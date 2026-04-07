import { assertMailPortInRange } from "./mailPort";
import type { MailEndpoint } from "./verifyCredentials";

export type MailServerPair = {
  imap: MailEndpoint;
  smtp: MailEndpoint;
};

/**
 * Resolve mail endpoints from explicit IMAP/SMTP settings only (no Gmail/Outlook presets).
 * Stored connections always use provider `imap` in the database.
 */
export function resolveImapSmtpEndpoints(custom: {
  imap: Partial<MailEndpoint> & { host?: string };
  smtp: Partial<MailEndpoint> & { host?: string };
}): MailServerPair {
  const imapHost = custom.imap?.host?.trim();
  const smtpHost = custom.smtp?.host?.trim();
  if (!imapHost || !smtpHost) {
    throw new Error("IMAP and SMTP host names are required");
  }

  const imapPort = custom.imap?.port ?? 993;
  const smtpPort = custom.smtp?.port ?? 587;
  const imapSecure = custom.imap?.secure ?? true;
  const smtpSecure = custom.smtp?.secure ?? false;

  assertMailPortInRange(imapPort, "IMAP");
  assertMailPortInRange(smtpPort, "SMTP");

  return {
    imap: { host: imapHost, port: imapPort, secure: imapSecure },
    smtp: { host: smtpHost, port: smtpPort, secure: smtpSecure },
  };
}
