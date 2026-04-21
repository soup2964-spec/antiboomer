/**
 * Server-only helper for campaign / bulk sends: build a Nodemailer transport
 * from a stored row (decrypts app password in memory — never log or return it).
 *
 * Before sending commercial email: merge placeholders per recipient with
 * `mergeOutreachCampaignForLead` (from `@/app/lib/campaignOutreach/mergeTemplate`), then pass the
 * merged plain body into `assembleOutreachEmailBodies` for CAN-SPAM footer + unsubscribe HTML/text.
 * Use `isRecipientSuppressed` to skip opted-out addresses.
 */
import { createSmtpTransportWithBrightDataProxy } from "@/app/lib/brightdata/nodemailerTransport";
import { decryptAppPassword } from "./crypto";
import type { MailEndpoint } from "./verifyCredentials";

export function createSmtpTransportFromSecrets(
  email: string,
  passwordCiphertext: string,
  smtp: MailEndpoint,
  options?: { brightDataSessionKey?: string },
) {
  const pass = decryptAppPassword(passwordCiphertext);
  const requireTls = smtp.port === 587 && !smtp.secure;
  return createSmtpTransportWithBrightDataProxy({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: email, pass: pass },
    ...(requireTls ? { requireTLS: true } : {}),
    ...(options?.brightDataSessionKey
      ? { brightDataSessionKey: options.brightDataSessionKey }
      : {}),
  });
}
