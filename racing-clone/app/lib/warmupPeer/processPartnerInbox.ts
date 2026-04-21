import { ImapFlow } from "imapflow";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildBrightDataProxyUrl, shouldUseBrightDataForImap } from "@/app/lib/brightdata/proxyConfig";
import { createSmtpTransportWithBrightDataProxy } from "@/app/lib/brightdata/nodemailerTransport";
import type { WarmupPartnerConfig } from "@/app/lib/warmupPeer/partnerEnv";

export type WarmupEnrollment = {
  clerkUserId: string;
  connectionId: string;
  senderEmail: string;
};

const REPLY_BODY =
  "Thanks — received and noted. This is an automated warmup reply from the Sponsorfi partner pool.";

function normalizeMessageId(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const t = raw.trim();
  if (!t) return null;
  return t.replace(/^<|>$/g, "").trim() || null;
}

function createPartnerSmtpTransport(partner: WarmupPartnerConfig) {
  const requireTls = partner.smtp.port === 587 && !partner.smtp.secure;
  return createSmtpTransportWithBrightDataProxy({
    host: partner.smtp.host,
    port: partner.smtp.port,
    secure: partner.smtp.secure,
    auth: { user: partner.email, pass: partner.password },
    ...(requireTls ? { requireTLS: true } : {}),
    brightDataSessionKey: "warmup-partner-smtp",
  });
}

async function getMessageState(
  supabase: SupabaseClient,
  messageId: string,
): Promise<{ spam_rescued: boolean; replied: boolean } | null> {
  const { data, error } = await supabase
    .from("warmup_peer_message_state")
    .select("spam_rescued, replied")
    .eq("message_id", messageId)
    .maybeSingle();
  if (error || !data) return null;
  return {
    spam_rescued: data.spam_rescued === true,
    replied: data.replied === true,
  };
}

async function upsertMessageState(
  supabase: SupabaseClient,
  row: {
    message_id: string;
    clerk_user_id: string;
    connection_id: string;
    spam_rescued?: boolean;
    replied?: boolean;
  },
): Promise<void> {
  const { error } = await supabase.from("warmup_peer_message_state").upsert(
    {
      message_id: row.message_id,
      clerk_user_id: row.clerk_user_id,
      connection_id: row.connection_id,
      spam_rescued: row.spam_rescued ?? false,
      replied: row.replied ?? false,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "message_id" },
  );
  if (error) {
    console.error("[warmup_peer] upsert state", error.message);
  }
}

/**
 * Move matching messages from spam to INBOX (Gmail-style folder).
 */
async function rescueSpamForSender(
  client: ImapFlow,
  partner: WarmupPartnerConfig,
  spamPath: string,
  enrollment: WarmupEnrollment,
  supabase: SupabaseClient,
): Promise<number> {
  let moved = 0;
  try {
    await client.mailboxOpen(spamPath);
  } catch (e) {
    console.warn("[warmup_peer] spam folder open failed", spamPath, e);
    return 0;
  }

  const since = new Date(Date.now() - 14 * 86_400_000);
  const uids = await client.search({
    from: enrollment.senderEmail,
    since,
  });
  if (uids === false || uids.length === 0) return 0;

  const uidList = uids.slice(0, 80);
  for await (const msg of client.fetch(uidList, { uid: true, envelope: true }, { uid: true })) {
    const mid = normalizeMessageId(msg.envelope?.messageId);
    if (!mid) continue;
    const st = await getMessageState(supabase, mid);
    if (st?.spam_rescued) continue;

    const uid = msg.uid;
    if (typeof uid !== "number") continue;

    const res = await client.messageMove(uid, "INBOX", { uid: true });
    if (res === false) continue;
    moved += 1;
    await upsertMessageState(supabase, {
      message_id: mid,
      clerk_user_id: enrollment.clerkUserId,
      connection_id: enrollment.connectionId,
      spam_rescued: true,
      replied: st?.replied ?? false,
    });
  }
  return moved;
}

/**
 * Mark read, star (flag), reply once per Message-ID.
 */
async function processInboxForSender(
  client: ImapFlow,
  partner: WarmupPartnerConfig,
  smtp: ReturnType<typeof createPartnerSmtpTransport>,
  enrollment: WarmupEnrollment,
  supabase: SupabaseClient,
): Promise<{ opened: number; replied: number }> {
  let opened = 0;
  let replied = 0;
  await client.mailboxOpen("INBOX");

  const since = new Date(Date.now() - 14 * 86_400_000);
  const uids = await client.search({
    from: enrollment.senderEmail,
    since,
  });
  if (uids === false || uids.length === 0) return { opened, replied };

  const uidList = uids.slice(0, 80);
  for await (const msg of client.fetch(
    uidList,
    { uid: true, envelope: true, flags: true },
    { uid: true },
  )) {
    const mid = normalizeMessageId(msg.envelope?.messageId);
    if (!mid) continue;

    const st = await getMessageState(supabase, mid);
    if (st?.replied) continue;

    const uid = msg.uid;
    if (typeof uid !== "number") continue;

    const flags = msg.flags instanceof Set ? [...msg.flags] : [];
    const hasSeen = flags.includes("\\Seen");
    if (!hasSeen) {
      await client.messageFlagsAdd(uid, ["\\Seen"], { uid: true });
      opened += 1;
    }
    const hasFlagged = flags.includes("\\Flagged");
    if (!hasFlagged) {
      await client.messageFlagsAdd(uid, ["\\Flagged"], { uid: true });
    }

    const subj = msg.envelope?.subject?.trim() || "Warmup";
    const rawMid = msg.envelope?.messageId?.trim();
    const inReplyTo =
      rawMid && rawMid.startsWith("<") ? rawMid : `<${rawMid ?? mid}>`;

    try {
      await smtp.sendMail({
        from: partner.email,
        to: enrollment.senderEmail,
        subject: subj.startsWith("Re:") ? subj : `Re: ${subj}`,
        text: REPLY_BODY,
        headers: {
          "In-Reply-To": inReplyTo,
          References: inReplyTo,
        },
      });
      replied += 1;
      await upsertMessageState(supabase, {
        message_id: mid,
        clerk_user_id: enrollment.clerkUserId,
        connection_id: enrollment.connectionId,
        spam_rescued: st?.spam_rescued ?? false,
        replied: true,
      });
    } catch (e) {
      console.error("[warmup_peer] reply failed", mid, e);
    }
  }

  return { opened, replied };
}

export async function processWarmupPartnerInbox(params: {
  supabase: SupabaseClient;
  partner: WarmupPartnerConfig;
  enrollments: WarmupEnrollment[];
}): Promise<{
  spamRescued: number;
  opened: number;
  replied: number;
  enrollmentsProcessed: number;
}> {
  const { supabase, partner, enrollments } = params;
  if (enrollments.length === 0) {
    return { spamRescued: 0, opened: 0, replied: 0, enrollmentsProcessed: 0 };
  }

  const proxyUrl = shouldUseBrightDataForImap()
    ? buildBrightDataProxyUrl({ sessionKey: "warmup-partner-imap" }) ?? undefined
    : undefined;

  const client = new ImapFlow({
    host: partner.imap.host,
    port: partner.imap.port,
    secure: partner.imap.secure,
    auth: { user: partner.email, pass: partner.password },
    logger: false,
    ...(proxyUrl ? { proxy: proxyUrl } : {}),
  });

  const smtp = createPartnerSmtpTransport(partner);
  let spamRescued = 0;
  let opened = 0;
  let replied = 0;

  try {
    await client.connect();
    for (const e of enrollments) {
      const spamPath = partner.spamFolder;
      spamRescued += await rescueSpamForSender(client, partner, spamPath, e, supabase);
      const inbox = await processInboxForSender(client, partner, smtp, e, supabase);
      opened += inbox.opened;
      replied += inbox.replied;
    }
  } finally {
    try {
      await smtp.close();
    } catch {
      /* noop */
    }
    try {
      await client.logout();
    } catch {
      /* noop */
    }
  }

  return {
    spamRescued,
    opened,
    replied,
    enrollmentsProcessed: enrollments.length,
  };
}
