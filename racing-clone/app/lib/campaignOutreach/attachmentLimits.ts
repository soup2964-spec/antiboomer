/** Shared limits for optional campaign email attachments (localStorage + API JSON). */

export const MAX_CAMPAIGN_ATTACHMENT_BYTES = 1_500_000; // ~1.5 MB raw file

export const ALLOWED_CAMPAIGN_ATTACHMENT_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
