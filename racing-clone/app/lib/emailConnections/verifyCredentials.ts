import { ImapFlow } from "imapflow";
import nodemailer from "nodemailer";

export type MailEndpoint = {
  host: string;
  port: number;
  secure: boolean;
};

export async function verifyImapLogin(
  email : string,
  password: string,
  imap: MailEndpoint,
): Promise<void> {
  const client = new ImapFlow({
    host: imap.host,
    port: imap.port,
    secure: imap.secure,
    auth: { user: email, pass: password },
    logger: false,
  });

  try {
    await client.connect();
    await client.mailboxOpen("INBOX");
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`IMAP failed: ${msg}`);
  } finally {
    try {
      await client.logout();
    } catch {
      /* ignore */
    }
  }
}

export async function verifySmtpLogin(
  email: string,
  password: string,
  smtp: MailEndpoint,
): Promise<void> {
  const requireTls = smtp.port === 587 && !smtp.secure;
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: email, pass: password },
    ...(requireTls ? { requireTLS: true } : {}),
  });

  try {
    await transport.verify();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`SMTP failed: ${msg}`);
  } finally {
    transport.close();
  }
}

export async function verifyImapAndSmtp(
  email: string,
  password: string,
  imap: MailEndpoint,
  smtp: MailEndpoint,
): Promise<void> {
  const [i, s] = await Promise.allSettled([
    verifyImapLogin(email, password, imap),
    verifySmtpLogin(email, password, smtp),
  ]);

  const errors: string[] = [];
  if (i.status === "rejected") errors.push(String(i.reason?.message ?? i.reason));
  if (s.status === "rejected") errors.push(String(s.reason?.message ?? s.reason));

  if (errors.length) {
    throw new Error(errors.join(" · "));
  }
}
