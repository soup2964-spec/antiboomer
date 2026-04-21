import type { ConnectedAccount } from "@/app/contexts/ConnectedEmailsContext";

/** JSON shape returned by /api/me/email-connections (matches client parser). */
export function connectedAccountToWire(account: ConnectedAccount) {
  return {
    id: account.id,
    email: account.email,
    provider: account.provider,
    verified: true as const,
    physicalAddress: account.physicalAddress ?? null,
    warmupEnabled: account.warmupEnabled ?? false,
    warmupStartedAt: account.warmupStartedAt ?? null,
    imapHost: account.imapHost,
    imapPort: account.imapPort,
    imapSecure: account.imapSecure,
    smtpHost: account.smtpHost,
    smtpPort: account.smtpPort,
    smtpSecure: account.smtpSecure,
  };
}
