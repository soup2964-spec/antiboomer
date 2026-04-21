import type { SupabaseClient } from "@supabase/supabase-js";
import { createSmtpTransportFromSecrets } from "@/app/lib/emailConnections/sendFromConnection";
import { getWarmupPartnerConfig, warmupPeerPingIntervalHours } from "@/app/lib/warmupPeer/partnerEnv";
import type { WarmupEnrollment } from "@/app/lib/warmupPeer/processPartnerInbox";

type ConnectionSecrets = {
  id: string;
  email: string;
  smtp_host: string;
  smtp_port: number;
  smtp_secure: boolean;
  password_ciphertext: string;
};

/**
 * Sends a minimal message from the user's mailbox to the warmup partner so the partner inbox has
 * traffic to process (opens / replies / spam rescue).
 */
export async function sendWarmupPingsForEnrollments(params: {
  supabase: SupabaseClient;
  enrollments: Array<WarmupEnrollment & { last_ping_at: string | null }>;
  maxPings: number;
}): Promise<{ sent: number; skipped: number }> {
  const partner = getWarmupPartnerConfig();
  if (!partner) return { sent: 0, skipped: 0 };

  const intervalMs = warmupPeerPingIntervalHours() * 60 * 60 * 1000;
  const now = Date.now();
  let sent = 0;
  let skipped = 0;

  for (const row of params.enrollments) {
    if (sent >= params.maxPings) break;
    const last = row.last_ping_at ? Date.parse(row.last_ping_at) : NaN;
    if (Number.isFinite(last) && now - last < intervalMs) {
      skipped += 1;
      continue;
    }

    const { data: conn, error } = await params.supabase
      .from("email_connections")
      .select("id, email, smtp_host, smtp_port, smtp_secure, password_ciphertext")
      .eq("id", row.connectionId)
      .eq("clerk_user_id", row.clerkUserId)
      .maybeSingle();

    if (error || !conn) {
      skipped += 1;
      continue;
    }

    const c = conn as ConnectionSecrets;
    const transport = createSmtpTransportFromSecrets(c.email, c.password_ciphertext, {
      host: c.smtp_host,
      port: c.smtp_port,
      secure: c.smtp_secure,
    }, { brightDataSessionKey: c.id });

    try {
      await transport.sendMail({
        from: c.email,
        to: partner.email,
        subject: `[Sponsorfi Warmup] handshake ${row.clerkUserId.slice(0, 8)}`,
        text: [
          "This is an automated sender-reputation warmup handshake.",
          `Account: ${row.clerkUserId}`,
          `Connection: ${row.connectionId}`,
          "You can ignore this message.",
        ].join("\n"),
      });
      sent += 1;

      const { error: upErr } = await params.supabase
        .from("user_warmup_peer")
        .update({
          last_ping_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("clerk_user_id", row.clerkUserId)
        .eq("connection_id", row.connectionId);

      if (upErr) {
        console.error("[warmup_peer] last_ping_at update", upErr.message);
      }
    } catch (e) {
      console.error("[warmup_peer] ping send", c.email, e);
      skipped += 1;
    } finally {
      try {
        await transport.close();
      } catch {
        /* noop */
      }
    }
  }

  return { sent, skipped };
}
