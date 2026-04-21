import type { SupabaseClient } from "@supabase/supabase-js";
import { getWarmupPartnerConfig, isWarmupPeerConfigured } from "@/app/lib/warmupPeer/partnerEnv";
import { processWarmupPartnerInbox, type WarmupEnrollment } from "@/app/lib/warmupPeer/processPartnerInbox";
import { sendWarmupPingsForEnrollments } from "@/app/lib/warmupPeer/sendUserPing";

type Row = {
  clerk_user_id: string;
  connection_id: string;
  last_ping_at: string | null;
  email_connections:
    | { email: string }
    | [{ email: string }]
    | null;
};

function normalizeEmailConnections(
  raw: Row["email_connections"],
): { email: string } | null {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    const first = raw[0];
    return first && typeof first.email === "string" ? { email: first.email } : null;
  }
  if (typeof raw.email === "string") return { email: raw.email };
  return null;
}

export async function loadPeerEnrollments(
  supabase: SupabaseClient,
): Promise<Array<WarmupEnrollment & { last_ping_at: string | null }>> {
  const { data, error } = await supabase
    .from("user_warmup_peer")
    .select(
      `
      clerk_user_id,
      connection_id,
      last_ping_at,
      email_connections!inner ( email )
    `,
    )
    .eq("enabled", true);

  if (error) {
    if (error.message?.includes("user_warmup_peer") || error.message?.includes("does not exist")) {
      return [];
    }
    throw new Error(error.message);
  }

  const rows = (Array.isArray(data) ? data : []) as Row[];
  const out: Array<WarmupEnrollment & { last_ping_at: string | null }> = [];
  for (const r of rows) {
    const ec = normalizeEmailConnections(r.email_connections);
    if (!ec?.email) continue;
    out.push({
      clerkUserId: r.clerk_user_id,
      connectionId: r.connection_id,
      senderEmail: ec.email.trim().toLowerCase(),
      last_ping_at: r.last_ping_at,
    });
  }
  return out;
}

export async function runWarmupPeerRound(supabase: SupabaseClient): Promise<{
  ok: boolean;
  skipped?: string;
  pings?: { sent: number; skipped: number };
  partner?: {
    spamRescued: number;
    opened: number;
    replied: number;
    enrollmentsProcessed: number;
  };
}> {
  if (!isWarmupPeerConfigured()) {
    return { ok: true, skipped: "WARMUP_PEER_EMAIL / WARMUP_PEER_EMAIL_PASSWORD not set" };
  }

  const partner = getWarmupPartnerConfig();
  if (!partner) {
    return { ok: true, skipped: "partner config incomplete" };
  }

  const enrollments = await loadPeerEnrollments(supabase);
  if (enrollments.length === 0) {
    return { ok: true, skipped: "no enrollments" };
  }

  const pings = await sendWarmupPingsForEnrollments({
    supabase,
    enrollments,
    maxPings: 20,
  });

  const partnerResult = await processWarmupPartnerInbox({
    supabase,
    partner,
    enrollments: enrollments.map(({ clerkUserId, connectionId, senderEmail }) => ({
      clerkUserId,
      connectionId,
      senderEmail,
    })),
  });

  return {
    ok: true,
    pings,
    partner: {
      spamRescued: partnerResult.spamRescued,
      opened: partnerResult.opened,
      replied: partnerResult.replied,
      enrollmentsProcessed: partnerResult.enrollmentsProcessed,
    },
  };
}
