import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { defaultCampaignState } from "@/app/types/campaignOutreach";
import {
  isCampaignPayload,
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

  let { data, error } = await supabase
    .from("user_outreach_campaigns")
    .select("id, name, is_active, payload, updated_at")
    .eq("clerk_user_id", userId)
    .order("updated_at", { ascending: false });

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
    console.error("[campaigns GET]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  if (!data?.length) {
    const insertPayload = defaultCampaignState();
    const ins = await supabase
      .from("user_outreach_campaigns")
      .insert({
        clerk_user_id: userId,
        name: "Campaign",
        is_active: true,
        payload: insertPayload,
        updated_at: new Date().toISOString(),
      })
      .select("id, name, is_active, payload, updated_at")
      .single();

    if (ins.error) {
      if (tableMissingMessage(ins.error.message)) {
        return NextResponse.json(
          {
            error:
              "Database table user_outreach_campaigns is missing. Run supabase/migrations/007_user_outreach_campaigns.sql.",
          },
          { status: 503 },
        );
      }
      console.error("[campaigns GET insert default]", ins.error.message);
      return NextResponse.json({ error: "Database error" }, { status: 500 });
    }

    data = [ins.data];
  }

  const campaigns = data.map((row) =>
    normalizeOutreachCampaignRow({
      id: row.id,
      name: row.name,
      is_active: row.is_active,
      payload: row.payload,
      updated_at: row.updated_at,
    }),
  );

  return NextResponse.json({ campaigns });
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const name =
    body &&
    typeof body === "object" &&
    "name" in body &&
    typeof (body as { name: unknown }).name === "string"
      ? normalizeCampaignName((body as { name: string }).name, "New campaign")
      : "New campaign";

  const payload = defaultCampaignState();

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const ins = await supabase
    .from("user_outreach_campaigns")
    .insert({
      clerk_user_id: userId,
      name,
      is_active: true,
      payload,
      updated_at: new Date().toISOString(),
    })
    .select("id, name, is_active, payload, updated_at")
    .single();

  if (ins.error) {
    if (tableMissingMessage(ins.error.message)) {
      return NextResponse.json(
        {
          error:
            "Database table user_outreach_campaigns is missing. Run supabase/migrations/007_user_outreach_campaigns.sql.",
        },
        { status: 503 },
      );
    }
    console.error("[campaigns POST]", ins.error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const row = ins.data;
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
