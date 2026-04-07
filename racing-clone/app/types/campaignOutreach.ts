export const DEFAULT_CAMPAIGN_SUBJECT =
  "Local partnership idea — supporting our racing program";

export const DEFAULT_CAMPAIGN_BODY = `Hi {{name}},

I'm {{sender_name}} with {{team_name}}. We're putting together partners for the {{season}} season and noticed {{company}} — we'd love to explore a simple local sponsorship (logo on the car, social mentions, at-track presence) that fits your marketing goals.

If you're open to a quick call or email thread, reply here and we can share details and a one-pager.

Thanks for your time,
{{sender_name}}
{{contact_email}}`;

export type CampaignOutreachState = {
  includedListIds: string[];
  senderAccountId: string | null;
  templateSubject: string;
  templateBody: string;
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
  return {
    includedListIds: [],
    senderAccountId: null,
    templateSubject: DEFAULT_CAMPAIGN_SUBJECT,
    templateBody: DEFAULT_CAMPAIGN_BODY,
  };
}
