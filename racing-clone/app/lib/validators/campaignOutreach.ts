import {
  defaultCampaignState,
  type CampaignOutreachState,
  type OutreachCampaignRow,
} from "@/app/types/campaignOutreach";

export function normalizeCampaignPayload(raw: unknown): CampaignOutreachState {
  const base = defaultCampaignState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  const o = raw as Record<string, unknown>;
  const ids = o.includedListIds;
  const subject = o.templateSubject;
  const body = o.templateBody;
  const sender = o.senderAccountId;
  return {
    includedListIds: Array.isArray(ids) ? ids.filter((x): x is string => typeof x === "string") : [],
    senderAccountId: sender === null || typeof sender === "string" ? sender : null,
    templateSubject:
      typeof subject === "string" && subject.trim() ? subject : base.templateSubject,
    templateBody: typeof body === "string" && body.trim() ? body : base.templateBody,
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
