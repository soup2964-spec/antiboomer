/**
 * Server-only helper for campaign / bulk sends: build a Nodemailer transport
 * from a stored row (decrypts app password in memory — never log or return it).
 *
 * Before sending commercial email: use `assembleOutreachEmailBodies` for the message
 * text/html (CAN-SPAM footer + unsubscribe), and `isRecipientSuppressed` to skip opted-out addresses.
 */
import nodemailer from "nodemailer";
import { decryptAppPassword } from "./crypto";
import type { MailEndpoint } from "./verifyCredentials";

export function createSmtpTransportFromSecrets(
  email: string,
  passwordCiphertext: string,
  smtp: MailEndpoint,
) {
  const pass = decryptAppPassword(passwordCiphertext);
  const requireTls = smtp.port === 587 && !smtp.secure;
  return nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: email, pass: pass },
    ...(requireTls ? { requireTLS: true } : {}),
  });
}
