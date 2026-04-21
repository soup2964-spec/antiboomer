import type { ConnectedAccount } from "@/app/contexts/ConnectedEmailsContext";

/** DB row shape for email_connections (no secret). */
export type EmailConnectionRowPublic = {
  id: string;
  clerk_user_id: string;
  email: string;
  provider: ConnectedAccount["provider"];
  imap_host: string;
  imap_port: number;
  imap_secure: boolean;
  smtp_host: string;
  smtp_port: number;
  smtp_secure: boolean;
  physical_address?: string | null;
  warmup_enabled?: boolean | null;
  warmup_started_at?: string | null;
  created_at: string;
  updated_at: string;
};

export function rowToConnectedAccount(row: EmailConnectionRowPublic): ConnectedAccount {
  const addr = row.physical_address;
  return {
    id: row.id,
    email: row.email.toLowerCase(),
    provider: row.provider,
    verified: true,
    ...(typeof addr === "string" && addr.trim() ? { physicalAddress: addr.trim() } : {}),
    ...(row.warmup_enabled === true ? { warmupEnabled: true as const } : { warmupEnabled: false as const }),
    ...(row.warmup_enabled === true &&
    typeof row.warmup_started_at === "string" &&
    row.warmup_started_at.trim()
      ? { warmupStartedAt: row.warmup_started_at }
      : {}),
    imapHost: row.imap_host,
    imapPort: row.imap_port,
    imapSecure: row.imap_secure,
    smtpHost: row.smtp_host,
    smtpPort: row.smtp_port,
    smtpSecure: row.smtp_secure,
  };
}
