import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { isWarmupPeerConfigured } from "@/app/lib/warmupPeer/partnerEnv";

type EnrollmentWire = {
  connectionId: string;
  enabled: boolean;
  lastPingAt: string | null;
  senderEmail: string;
};

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Server misconfigured" }, { status: 503 });
  }

  const available = isWarmupPeerConfigured();

  const { data, error } = await supabase
    .from("user_warmup_peer")
    .select(
      `
      connection_id,
      enabled,
      last_ping_at,
      email_connections!inner ( email )
    `,
    )
    .eq("clerk_user_id", userId);

  if (error) {
    if (error.message?.includes("user_warmup_peer") || error.message?.includes("does not exist")) {
      return NextResponse.json({
        available,
        enrollments: [] as EnrollmentWire[],
        hint: "Run supabase/migrations/010_warmup_peer_network.sql in Supabase.",
      });
    }
    console.error("[warmup-peer GET]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const rows = Array.isArray(data) ? data : [];
  const enrollments: EnrollmentWire[] = [];
  for (const r of rows as Array<{
    connection_id: string;
    enabled: boolean;
    last_ping_at: string | null;
    email_connections: { email: string } | [{ email: string }] | null;
  }>) {
    const ec = r.email_connections;
    const email =
      ec && !Array.isArray(ec)
        ? ec.email
        : Array.isArray(ec) && ec[0]
          ? ec[0].email
          : "";
    if (!email) continue;
    enrollments.push({
      connectionId: r.connection_id,
      enabled: r.enabled === true,
      lastPingAt: r.last_ping_at,
      senderEmail: email.toLowerCase(),
    });
  }

  return NextResponse.json({ available, enrollments });
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isWarmupPeerConfigured()) {
    return NextResponse.json(
      {
        error:
          "Peer warmup is not configured on the server (set WARMUP_PEER_EMAIL and WARMUP_PEER_EMAIL_PASSWORD).",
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
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const connectionId = typeof b.connectionId === "string" ? b.connectionId.trim() : "";
  const enabled = b.enabled === true;
  if (!connectionId) {
    return NextResponse.json({ error: "connectionId is required" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Server misconfigured" }, { status: 503 });
  }

  const { data: conn, error: connErr } = await supabase
    .from("email_connections")
    .select("id")
    .eq("id", connectionId)
    .eq("clerk_user_id", userId)
    .maybeSingle();

  if (connErr) {
    console.error("[warmup-peer POST] conn", connErr.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
  if (!conn) {
    return NextResponse.json({ error: "Connection not found" }, { status: 404 });
  }

  const { error: upErr } = await supabase.from("user_warmup_peer").upsert(
    {
      clerk_user_id: userId,
      connection_id: connectionId,
      enabled,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "clerk_user_id,connection_id" },
  );

  if (upErr) {
    console.error("[warmup-peer POST] upsert", upErr.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, connectionId, enabled });
}
