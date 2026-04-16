import {
  defaultCampaignState,
  type CampaignEmailAttachment,
  type CampaignOutreachState,
  type OutreachCampaignRow,
} from "@/app/types/campaignOutreach";
import {
  ALLOWED_CAMPAIGN_ATTACHMENT_MIME_TYPES,
  MAX_CAMPAIGN_ATTACHMENT_BYTES,
} from "@/app/lib/campaignOutreach/attachmentLimits";
import { isEmailTemplatePresetId } from "@/app/lib/campaignOutreach/emailTemplatePresets";

function normalizeAttachment(raw: unknown): CampaignEmailAttachment | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const filename =
    typeof o.filename === "string" ? o.filename.trim().replace(/[\\/]/g, "_").slice(0, 255) : "";
  const mimeType =
    typeof o.mimeType === "string" ? o.mimeType.trim().toLowerCase().split(";")[0] ?? "" : "";
  const dataBase64 =
    typeof o.dataBase64 === "string" ? o.dataBase64.replace(/\s/g, "") : "";
  if (!filename || !mimeType || !dataBase64) return null;
  if (!ALLOWED_CAMPAIGN_ATTACHMENT_MIME_TYPES.has(mimeType)) return null;
  const approxBytes = (dataBase64.length * 3) / 4;
  if (!Number.isFinite(approxBytes) || approxBytes > MAX_CAMPAIGN_ATTACHMENT_BYTES) return null;
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(dataBase64) || dataBase64.length % 4 !== 0) return null;
  return { filename, mimeType, dataBase64 };
}

/**
 * When the client PUTs campaign data, stale React state often omits `sentRecipientEmails`
 * and `suppressedRecipientEmails` (only the server updates them after sends). Union-merge
 * with the existing DB payload so autosync cannot wipe progress or make cron re-mail the same contact.
 */
export function mergeCampaignPayloadPreserveSentRecipients(
  existingPayload: unknown,
  incoming: CampaignOutreachState,
): CampaignOutreachState {
  const existing = normalizeCampaignPayload(existingPayload);
  const mergedSent = new Set([...existing.sentRecipientEmails, ...incoming.sentRecipientEmails]);
  const mergedSuppressed = new Set([
    ...existing.suppressedRecipientEmails,
    ...incoming.suppressedRecipientEmails,
  ]);
  return {
    ...incoming,
    sentRecipientEmails: [...mergedSent],
    suppressedRecipientEmails: [...mergedSuppressed],
  };
}

export function normalizeCampaignPayload(raw: unknown): CampaignOutreachState {
  const base = defaultCampaignState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  const o = raw as Record<string, unknown>;
  const ids = o.includedListIds;
  const subject = o.templateSubject;
  const body = o.templateBody;
  const sender = o.senderAccountId;
  const sentRecipientEmails = o.sentRecipientEmails;
  const suppressedRecipientEmails = o.suppressedRecipientEmails;
  const presetRaw = o.selectedPresetId;
  const selectedPresetId =
    typeof presetRaw === "string" && isEmailTemplatePresetId(presetRaw) ? presetRaw : null;
  const attachment = normalizeAttachment(o.templateAttachment);
  const teamRaw = o.racingTeamName;
  const seasonRaw = o.racingSeason;
  const liveRaw = o.outreachLive;
  return {
    includedListIds: Array.isArray(ids) ? ids.filter((x): x is string => typeof x === "string") : [],
    senderAccountId: sender === null || typeof sender === "string" ? sender : null,
    sentRecipientEmails: Array.isArray(sentRecipientEmails)
      ? [...new Set(
          sentRecipientEmails
            .filter((x): x is string => typeof x === "string")
            .map((x) => x.trim().toLowerCase())
            .filter(Boolean),
        )]
      : [],
    suppressedRecipientEmails: Array.isArray(suppressedRecipientEmails)
      ? [...new Set(
          suppressedRecipientEmails
            .filter((x): x is string => typeof x === "string")
            .map((x) => x.trim().toLowerCase())
            .filter(Boolean),
        )]
      : [],
    templateSubject:
      typeof subject === "string" && subject.trim() ? subject : base.templateSubject,
    templateBody: typeof body === "string" && body.trim() ? body : base.templateBody,
    selectedPresetId,
    templateAttachment: attachment,
    racingTeamName:
      typeof teamRaw === "string" ? teamRaw.trim().slice(0, 120) : "",
    racingSeason:
      typeof seasonRaw === "string" && seasonRaw.trim()
        ? seasonRaw.trim().slice(0, 40)
        : base.racingSeason,
    outreachLive: liveRaw === true,
  };
}

export function isCampaignPayload(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function normalizeCampaignName(raw: unknown, fallback = "Campaign"): string {
  if (typeof raw !== "string") return fallback;
  const t = raw.trim();
  return t.length > 0 ? t.slice(0, 120) : fallback;
}

export function normalizeOutreachCampaignRow(row: {
  id: string;
  name: string;
  is_active: boolean;
  payload: unknown;
  updated_at: string | null;
}): OutreachCampaignRow {
  return {
    id: row.id,
    name: normalizeCampaignName(row.name),
    isActive: Boolean(row.is_active),
    payload: normalizeCampaignPayload(row.payload),
    updatedAt: row.updated_at,
  };
}
