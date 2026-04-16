export const DEFAULT_CAMPAIGN_SUBJECT =
  "Sponsorship opportunity — {{company}}";

export const DEFAULT_CAMPAIGN_BODY = `Hi,

I'm {{sender_name}}. We're building our {{season}} sponsor roster and {{company}} looks like a strong fit for trackside and digital visibility with our program.

I'd love to share a simple sponsorship outline—logo placement, social mentions, and optional hospitality—scaled to what works for you.

Reply here and we can send a one-pager or set a quick call.

Thanks,
{{sender_name}}`;
/** Optional single file attached to campaign sends (stored as base64 in JSON). */
export type CampaignEmailAttachment = {
  filename: string;
  mimeType: string;
  dataBase64: string;
};

export type CampaignOutreachState = {
  includedListIds: string[];
  senderAccountId: string | null;
  /** Lowercased recipient emails already sent for this campaign. */
  sentRecipientEmails: string[];
  /**
   * Lowercased emails skipped for this campaign (e.g. unsubscribe/suppression) so the queue
   * advances without retrying the same address every cron run.
   */
  suppressedRecipientEmails: string[];
  templateSubject: string;
  templateBody: string;
  /** Which built-in preset was last applied; cleared when the user edits the template manually. */
  selectedPresetId: string | null;
  templateAttachment: CampaignEmailAttachment | null;
  /** Reserved for future campaign metadata; not used as a merge field. */
  racingTeamName: string;
  /** E.g. "2026" — merges as {{season}}. */
  racingSeason: string;
  /**
   * When true, scheduled auto-dispatch may send for this campaign (after user completes setup and goes live).
   * Manual “Send now” does not require this flag.
   */
  outreachLive: boolean;
};

/** One persisted outreach campaign (server row or local mirror). */
export type OutreachCampaignRow = {
  id: string;
  name: string;
  isActive: boolean;
  payload: CampaignOutreachState;
  updatedAt: string | null;
};

export function defaultCampaignState(): CampaignOutreachState {
  const year = new Date().getFullYear().toString();
  return {
    includedListIds: [],
    senderAccountId: null,
    sentRecipientEmails: [],
    suppressedRecipientEmails: [],
    templateSubject: DEFAULT_CAMPAIGN_SUBJECT,
    templateBody: DEFAULT_CAMPAIGN_BODY,
    selectedPresetId: null,
    templateAttachment: null,
    racingTeamName: "",
    racingSeason: year,
    outreachLive: false,
  };
}
