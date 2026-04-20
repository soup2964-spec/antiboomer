import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { LeadRow, SavedEmailList } from "@/app/types/emailList";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { isLeadRow } from "@/app/lib/validators/emailList";
import { mapPool } from "@/app/lib/async/mapPool";
import { verifyEmailWithMyEmailVerifier } from "@/app/lib/myemailverifier/verifySingle";
import { hasUnlimitedEmailVerifications } from "@/app/lib/emailList/unlimitedVerification";

const MAX_LEADS_PER_VERIFY_REQUEST = 40;
const MAX_VERIFICATIONS_PER_MONTH = 200;

function rowToList(row: {
  id: string;
  name: string;
  leads: unknown;
  created_at: string;
}): SavedEmailList {
  const leads = Array.isArray(row.leads) ? row.leads.filter(isLeadRow) : [];
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    leads,
  };
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.MYEMAILVERIFIER_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Server misconfigured: add MYEMAILVERIFIER_API_KEY (from https://myemailverifier.com API settings)",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Expected JSON object" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const listId = b.listId;
  const leadIdsRaw = b.leadIds;

  if (typeof listId !== "string" || !listId.trim()) {
    return NextResponse.json({ error: "listId is required" }, { status: 400 });
  }
  if (!Array.isArray(leadIdsRaw) || leadIdsRaw.length === 0) {
    return NextResponse.json({ error: "leadIds must be a non-empty array" }, { status: 400 });
  }

  const leadIds = leadIdsRaw.filter((x): x is string => typeof x === "string" && x.length > 0);
  if (leadIds.length === 0) {
    return NextResponse.json({ error: "No valid lead ids" }, { status: 400 });
  }
  if (leadIds.length > MAX_LEADS_PER_VERIFY_REQUEST) {
    return NextResponse.json(
      { error: `Select at most ${MAX_LEADS_PER_VERIFY_REQUEST} contacts per verification run` },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const { data: row, error: fetchError } = await supabase
    .from("saved_email_lists")
    .select("id, name, leads, created_at")
    .eq("id", listId.trim())
    .eq("clerk_user_id", userId)
    .maybeSingle();

  if (fetchError) {
    console.error("[email-lists verify GET]", fetchError.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
  if (!row) {
    return NextResponse.json({ error: "List not found" }, { status: 404 });
  }

  const list = rowToList({
    id: row.id,
    name: row.name,
    leads: row.leads,
    created_at: row.created_at,
  });

  const idSet = new Set(leadIds);
  const toVerify = list.leads.filter((l) => idSet.has(l.id) && l.email.trim().length > 0);

  if (toVerify.length === 0) {
    return NextResponse.json(
      { error: "No matching contacts with an email to verify" },
      { status: 400 },
    );
  }

  const clerkUser = await currentUser();
  const primaryEmail = clerkUser?.primaryEmailAddress?.emailAddress;
  const skipVerificationQuota = hasUnlimitedEmailVerifications(primaryEmail);

  let quota: { allowed: boolean; remaining: number; used: number };

  if (skipVerificationQuota) {
    quota = {
      allowed: true,
      used: 0,
      remaining: MAX_VERIFICATIONS_PER_MONTH,
    };
  } else {
    const { data: quotaRows, error: quotaError } = await supabase.rpc(
      "reserve_email_verification_quota",
      {
        p_clerk_user_id: userId,
        p_requested: toVerify.length,
        p_monthly_limit: MAX_VERIFICATIONS_PER_MONTH,
      },
    );

    if (quotaError) {
      console.error("[email-lists verify QUOTA]", quotaError.message);
      return NextResponse.json({ error: "Database error" }, { status: 500 });
    }

    const row = Array.isArray(quotaRows)
      ? (quotaRows[0] as { allowed?: boolean; remaining?: number; used?: number } | undefined)
      : undefined;

    if (!row?.allowed) {
      const remaining = Math.max(0, Number(row?.remaining ?? 0));
      const used = Number(row?.used ?? MAX_VERIFICATIONS_PER_MONTH);
      return NextResponse.json(
        {
          error: `Monthly verification limit reached. You can verify up to ${MAX_VERIFICATIONS_PER_MONTH} emails per calendar month.`,
          remaining,
          used,
          monthlyLimit: MAX_VERIFICATIONS_PER_MONTH,
        },
        { status: 429 },
      );
    }

    quota = {
      allowed: true,
      remaining: Math.max(0, Number(row.remaining ?? 0)),
      used: Number(row.used ?? 0),
    };
  }

  const snapshots = await mapPool(toVerify, 3, async (lead) => {
    const r = await verifyEmailWithMyEmailVerifier(lead.email, apiKey);
    if (r.ok) {
      return { id: lead.id, snapshot: r.snapshot };
    }
    return {
      id: lead.id,
      snapshot: {
        status: "error" as const,
        reason: r.error,
        checkedAt: new Date().toISOString(),
      },
    };
  });

  const byId = new Map(snapshots.map((s) => [s.id, s.snapshot]));

  const nextLeads: LeadRow[] = list.leads.map((lead) => {
    const snap = byId.get(lead.id);
    if (!snap) return lead;
    return { ...lead, emailVerification: snap };
  });

  const { error: updateError } = await supabase
    .from("saved_email_lists")
    .update({ leads: nextLeads })
    .eq("id", list.id)
    .eq("clerk_user_id", userId);

  if (updateError) {
    console.error("[email-lists verify UPDATE]", updateError.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const updated: SavedEmailList = {
    ...list,
    leads: nextLeads,
  };

  return NextResponse.json({
    list: updated,
    quota: {
      remaining: Math.max(0, Number(quota.remaining ?? 0)),
      used: Number(quota.used ?? 0),
      monthlyLimit: MAX_VERIFICATIONS_PER_MONTH,
      unlimited: skipVerificationQuota,
    },
  });
}
