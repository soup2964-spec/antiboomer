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

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const { data, error } = await supabase
    .from("user_outreach_campaigns")
    .select("id, name, is_active, payload, updated_at")
    .eq("clerk_user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    if (error.message?.includes("relation") && error.message?.includes("does not exist")) {
      return NextResponse.json(
        {
          error:
            "Database table user_outreach_campaigns is missing. Run supabase/migrations/007_user_outreach_campaigns.sql.",
        },
        { status: 503 },
      );
    }
    console.error("[campaign-outreach GET]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const campaigns = (data ?? []).map((row) =>
    normalizeOutreachCampaignRow({
      id: row.id,
      name: row.name,
      is_active: row.is_active,
      payload: row.payload,
      updated_at: row.updated_at,
    }),
  );
  const activeCampaignId = campaigns[0]?.id ?? null;

  return NextResponse.json({ campaigns, activeCampaignId });
}

export async function PUT(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("campaigns" in body)) {
    return NextResponse.json(
      { error: "Expected { campaigns: CampaignRow[], activeCampaignId?: string|null }" },
      { status: 400 },
    );
  }

  const rawCampaigns = (body as { campaigns: unknown }).campaigns;
  const requestedActiveId =
    (body as { activeCampaignId?: unknown }).activeCampaignId === null ||
    typeof (body as { activeCampaignId?: unknown }).activeCampaignId === "string"
      ? ((body as { activeCampaignId?: unknown }).activeCampaignId as string | null | undefined)
      : undefined;

  if (!Array.isArray(rawCampaigns)) {
    return NextResponse.json({ error: "campaigns must be an array" }, { status: 400 });
  }

  type CampaignInput = {
    id: string;
    name: string;
    is_active: boolean;
    payload: ReturnType<typeof normalizeCampaignPayload>;
    updated_at: string;
    clerk_user_id: string;
  };
  const campaigns: CampaignInput[] = [];
  for (const c of rawCampaigns) {
    if (!c || typeof c !== "object" || Array.isArray(c)) continue;
    const row = c as Record<string, unknown>;
    const id = typeof row.id === "string" ? row.id : null;
    if (!id) continue;
    const payloadRaw = row.payload;
    if (!isCampaignPayload(payloadRaw)) continue;
    campaigns.push({
      id,
      name: normalizeCampaignName(row.name),
      is_active: row.isActive === false ? false : true,
      payload: normalizeCampaignPayload(payloadRaw),
      updated_at:
        typeof row.updatedAt === "string" && row.updatedAt.trim()
          ? row.updatedAt
          : new Date().toISOString(),
      clerk_user_id: userId,
    });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const { data: existingIdsRows, error: existingErr } = await supabase
    .from("user_outreach_campaigns")
    .select("id")
    .eq("clerk_user_id", userId);
  if (existingErr) {
    console.error("[campaign-outreach PUT:list]", existingErr.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const existingIds = new Set((existingIdsRows ?? []).map((r) => r.id));
  const nextIds = new Set(campaigns.map((c) => c.id));
  const idsToDelete = [...existingIds].filter((id) => !nextIds.has(id));

  let payloadById = new Map<string, unknown>();
  if (nextIds.size > 0) {
    const { data: existingPayloadRows } = await supabase
      .from("user_outreach_campaigns")
      .select("id, payload")
      .eq("clerk_user_id", userId)
      .in("id", [...nextIds]);
    payloadById = new Map(
      (existingPayloadRows ?? []).map((r) => [r.id, r.payload]),
    );
  }

  const campaignsToSave = campaigns.map((c) => ({
    ...c,
    payload: mergeCampaignPayloadPreserveSentRecipients(payloadById.get(c.id), c.payload),
  }));

  if (campaignsToSave.length > 0) {
    const { error: upsertErr } = await supabase
      .from("user_outreach_campaigns")
      .upsert(campaignsToSave, { onConflict: "id" });
    if (upsertErr) {
      if (
        upsertErr.message?.includes("relation") &&
        upsertErr.message?.includes("does not exist")
      ) {
        return NextResponse.json(
          {
            error:
              "Database table user_outreach_campaigns is missing. Run supabase/migrations/007_user_outreach_campaigns.sql.",
          },
          { status: 503 },
        );
      }
      console.error("[campaign-outreach PUT:upsert]", upsertErr.message);
      return NextResponse.json({ error: "Database error" }, { status: 500 });
    }
  }

  if (idsToDelete.length > 0) {
    const { error: deleteErr } = await supabase
      .from("user_outreach_campaigns")
      .delete()
      .eq("clerk_user_id", userId)
      .in("id", idsToDelete);
    if (deleteErr) {
      console.error("[campaign-outreach PUT:delete]", deleteErr.message);
      return NextResponse.json({ error: "Database error" }, { status: 500 });
    }
  }

  const { data: refreshed, error: readErr } = await supabase
    .from("user_outreach_campaigns")
    .select("id, name, is_active, payload, updated_at")
    .eq("clerk_user_id", userId)
    .order("updated_at", { ascending: false });
  if (readErr) {
    console.error("[campaign-outreach PUT:read]", readErr.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const normalized = (refreshed ?? []).map((row) =>
    normalizeOutreachCampaignRow({
      id: row.id,
      name: row.name,
      is_active: row.is_active,
      payload: row.payload,
      updated_at: row.updated_at,
    }),
  );
  const activeCampaignId =
    requestedActiveId && normalized.some((c) => c.id === requestedActiveId)
      ? requestedActiveId
      : (normalized[0]?.id ?? null);

  return NextResponse.json({ ok: true, campaigns: normalized, activeCampaignId });
}
