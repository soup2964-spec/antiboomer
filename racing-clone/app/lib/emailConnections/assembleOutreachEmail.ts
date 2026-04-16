import type { Attachment } from "nodemailer/lib/mailer";
import { getPublicAppOrigin } from "./appOrigin";
import { defaultUnsubscribeExpirySeconds, signUnsubscribeToken } from "./unsubscribeToken";

export type OutreachEmailTemplateAttachmentInput = {
  filename: string;
  mimeType: string;
  dataBase64: string;
};

export type AssembleOutreachEmailParams = {
  /** Plain-text body only (user template); HTML is derived. */
  templateBodyPlain: string;
  physicalAddress: string;
  /**
   * When true, omit postal lines in the footer (unsubscribe + disclosure remain).
   * Callers must only set this for the platform owner account per product policy.
   */
  omitPostalAddress?: boolean;
  connectionId: string;
  recipientEmail: string;
  /** Shown in footer as the sending identity (e.g. same as From). */
  fromEmail: string;
  /** Optional files (e.g. one-pager PDF) — same for every recipient when batching. */
  templateAttachments?: OutreachEmailTemplateAttachmentInput[];
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function plainToSimpleHtml(plain: string): string {
  const trimmed = plain.trim();
  if (!trimmed) return "<p></p>";
  return trimmed
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br />")}</p>`)
    .join("\n");
}

/**
 * Builds signed one-click unsubscribe URL. Throws if secret or public origin is missing.
 */
export function buildOutreachUnsubscribeUrl(connectionId: string, recipientEmail: string): string {
  const origin = getPublicAppOrigin();
  if (!origin) {
    throw new Error("Set NEXT_PUBLIC_APP_URL (or deploy on Vercel with VERCEL_URL) for unsubscribe links.");
  }
  const token = signUnsubscribeToken({
    connectionId,
    email: recipientEmail.trim().toLowerCase(),
    exp: defaultUnsubscribeExpirySeconds(),
  });
  const q = new URLSearchParams({ token });
  return `${origin}/api/unsubscribe?${q.toString()}`;
}

/**
 * Appends CAN-SPAM style physical address and unsubscribe link to plain + HTML parts.
 * Use the returned bodies when sending multipart/alternative email.
 */
function toNodemailerAttachments(
  inputs: OutreachEmailTemplateAttachmentInput[] | undefined,
): Attachment[] {
  if (!inputs?.length) return [];
  return inputs.map((a) => ({
    filename: a.filename,
    content: Buffer.from(a.dataBase64, "base64"),
    contentType: a.mimeType,
  }));
}

export function assembleOutreachEmailBodies(params: AssembleOutreachEmailParams): {
  text: string;
  html: string;
  unsubscribeUrl: string;
  /** Pass to nodemailer `attachments` when sending. */
  attachments: Attachment[];
} {
  const {
    templateBodyPlain,
    physicalAddress,
    omitPostalAddress,
    connectionId,
    recipientEmail,
    fromEmail,
    templateAttachments,
  } = params;
  const addr = physicalAddress.trim();
  const omitPostal = omitPostalAddress === true;
  if (!omitPostal && !addr) {
    throw new Error("physicalAddress is required before sending commercial email.");
  }

  const unsubscribeUrl = buildOutreachUnsubscribeUrl(connectionId, recipientEmail);

  const textFooterLines = [
    "",
    "---",
    `You are receiving this email from ${fromEmail} regarding a sponsorship or partnership inquiry.`,
    `To stop receiving these messages from this sender, unsubscribe: ${unsubscribeUrl}`,
  ];
  if (!omitPostal) {
    textFooterLines.push("", "Postal address:", addr);
  }
  const textFooter = textFooterLines.join("\n");

  const text = `${templateBodyPlain.trimEnd()}${textFooter}`;

  const mainHtml = plainToSimpleHtml(templateBodyPlain);
  const postalBlock = omitPostal
    ? ""
    : `
      <p style="margin:0 0 6px;font-weight:600;">Postal address</p>
      <p style="margin:0;white-space:pre-line;">${escapeHtml(addr)}</p>`;
  const footerHtml = `
<hr style="border:none;border-top:1px solid #d4d4d8;margin:28px 0;" />
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="font-family:system-ui,sans-serif;font-size:12px;line-height:1.5;color:#52525b;">
  <tr>
    <td>
      <p style="margin:0 0 12px;">You are receiving this email from <strong>${escapeHtml(fromEmail)}</strong> regarding a sponsorship or partnership inquiry.</p>
      <p style="margin:0 0 16px;">
        <a href="${escapeHtml(unsubscribeUrl)}" style="display:inline-block;padding:10px 16px;background:#18181b;color:#fafafa;text-decoration:none;border-radius:6px;font-weight:600;">Unsubscribe</a>
      </p>${postalBlock}
    </td>
  </tr>
</table>`;

  const html = `<!DOCTYPE html>
<html><body style="margin:0;padding:16px;background:#fafafa;">
<div style="max-width:640px;margin:0 auto;background:#fff;padding:24px;border-radius:8px;">
${mainHtml}
${footerHtml}
</div>
</body></html>`;

  return {
    text,
    html,
    unsubscribeUrl,
    attachments: toNodemailerAttachments(templateAttachments),
  };
}
