import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  isCampaignPayload,
  mergeCampaignPayloadPreserveSentRecipients,
  normalizeCampaignName,
  normalizeCampaignPayload,
  normalizeOutreachCampaignRow,
} from "@/app/lib/validators/campaignOutreach";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";

function tableMissingMessage(msg: string | undefined) {
  return (
    msg?.includes("relation") &&
    (msg?.includes("user_outreach_campaigns") || msg?.includes("does not exist"))
  );
}

type RouteParams = { params: Promise<{ id: string }> };

export async function PUT(request: Request, ctx: RouteParams) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: campaignId } = await ctx.params;
  if (!campaignId) {
    return NextResponse.json({ error: "Missing campaign id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Expected JSON body" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const { data: existing, error: exErr } = await supabase
    .from("user_outreach_campaigns")
    .select("id, clerk_user_id, payload")
    .eq("id", campaignId)
    .maybeSingle();

  if (exErr) {
    console.error("[campaigns PUT lookup]", exErr.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
  if (!existing || existing.clerk_user_id !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if ("name" in b) {
    patch.name = normalizeCampaignName(b.name);
  }
  if ("isActive" in b) {
    patch.is_active = Boolean(b.isActive);
  }
  if ("payload" in b) {
    if (!isCampaignPayload(b.payload)) {
      return NextResponse.json({ error: "payload must be a JSON object" }, { status: 400 });
    }
    patch.payload = mergeCampaignPayloadPreserveSentRecipients(
      existing.payload,
      normalizeCampaignPayload(b.payload),
    );
  }

  if (Object.keys(patch).length <= 1) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  const { data: row, error } = await supabase
    .from("user_outreach_campaigns")
    .update(patch)
    .eq("id", campaignId)
    .eq("clerk_user_id", userId)
    .select("id, name, is_active, payload, updated_at")
    .single();

  if (error) {
    if (tableMissingMessage(error.message)) {
      return NextResponse.json(
        {
          error:
            "Database table user_outreach_campaigns is missing. Run supabase/migrations/007_user_outreach_campaigns.sql.",
        },
        { status: 503 },
      );
    }
    console.error("[campaigns PUT]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  return NextResponse.json({
    campaign: normalizeOutreachCampaignRow({
      id: row.id,
      name: row.name,
      is_active: row.is_active,
      payload: row.payload,
      updated_at: row.updated_at,
    }),
  });
}

export async function DELETE(_request: Request, ctx: RouteParams) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: campaignId } = await ctx.params;
  if (!campaignId) {
    return NextResponse.json({ error: "Missing campaign id" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const { data: rows, error: countErr } = await supabase
    .from("user_outreach_campaigns")
    .select("id")
    .eq("clerk_user_id", userId);

  if (countErr) {
    console.error("[campaigns DELETE count]", countErr.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  if (!rows || rows.length <= 1) {
    return NextResponse.json(
      { error: "You must keep at least one campaign." },
      { status: 400 },
    );
  }

  const { data: target, error: tErr } = await supabase
    .from("user_outreach_campaigns")
    .select("id, clerk_user_id")
    .eq("id", campaignId)
    .maybeSingle();

  if (tErr || !target || target.clerk_user_id !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { error: delErr } = await supabase
    .from("user_outreach_campaigns")
    .delete()
    .eq("id", campaignId)
    .eq("clerk_user_id", userId);

  if (delErr) {
    if (tableMissingMessage(delErr.message)) {
      return NextResponse.json(
        {
          error:
            "Database table user_outreach_campaigns is missing. Run supabase/migrations/007_user_outreach_campaigns.sql.",
        },
        { status: 503 },
      );
    }
    console.error("[campaigns DELETE]", delErr.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
