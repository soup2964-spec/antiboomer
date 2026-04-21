/**
 * Dedicated warmup partner mailbox (your pool). Set in Vercel; never exposed to the client.
 * Use a Google Workspace or similar account with IMAP + "App password" or OAuth app (not implemented here).
 */
export type WarmupPartnerConfig = {
  email: string;
  imap: { host: string; port: number; secure: boolean };
  smtp: { host: string; port: number; secure: boolean };
  password: string;
  /** Gmail default: [Gmail]/Spam */
  spamFolder: string;
};

function parseBool(v: string | undefined, fallback: boolean): boolean {
  if (!v) return fallback;
  const t = v.trim().toLowerCase();
  return t === "1" || t === "true" || t === "yes";
}

function parsePort(v: string | undefined, fallback: number): number {
  const n = v ? Number.parseInt(v, 10) : NaN;
  return Number.isFinite(n) && n > 0 && n <= 65535 ? n : fallback;
}

export function isWarmupPeerConfigured(): boolean {
  const email = process.env.WARMUP_PEER_EMAIL?.trim();
  const pass = process.env.WARMUP_PEER_EMAIL_PASSWORD?.trim();
  return Boolean(email && pass && email.includes("@"));
}

export function getWarmupPartnerConfig(): WarmupPartnerConfig | null {
  if (!isWarmupPeerConfigured()) return null;
  const email = process.env.WARMUP_PEER_EMAIL!.trim();
  const password = process.env.WARMUP_PEER_EMAIL_PASSWORD!.trim();
  const imapHost = process.env.WARMUP_PEER_IMAP_HOST?.trim() || "imap.gmail.com";
  const imapPort = parsePort(process.env.WARMUP_PEER_IMAP_PORT, 993);
  const imapSecure = parseBool(process.env.WARMUP_PEER_IMAP_SECURE, true);
  const smtpHost = process.env.WARMUP_PEER_SMTP_HOST?.trim() || "smtp.gmail.com";
  const smtpPort = parsePort(process.env.WARMUP_PEER_SMTP_PORT, 465);
  const smtpSecure = parseBool(process.env.WARMUP_PEER_SMTP_SECURE, true);
  const spamFolder = process.env.WARMUP_PEER_SPAM_FOLDER?.trim() || "[Gmail]/Spam";

  return {
    email,
    password,
    imap: { host: imapHost, port: imapPort, secure: imapSecure },
    smtp: { host: smtpHost, port: smtpPort, secure: smtpSecure },
    spamFolder,
  };
}

/** Minimum hours between automated pings from a user mailbox to the partner. */
export function warmupPeerPingIntervalHours(): number {
  const raw = process.env.WARMUP_PEER_PING_INTERVAL_HOURS?.trim();
  const n = raw ? Number.parseInt(raw, 10) : 24;
  if (!Number.isFinite(n) || n < 6) return 24;
  return Math.min(n, 168);
}
