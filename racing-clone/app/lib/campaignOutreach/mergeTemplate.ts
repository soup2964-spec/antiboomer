/**
 * Replace outreach merge tokens in subject/body when sending or previewing.
 *
 * - {{company}} → prospect business from the lead row
 * - {{sender_name}} → signed-in user's display name (or fallback)
 * - {{season}} → your campaign season
 */

export type MergeOutreachContext = {
  recipientCompany: string;
  senderName: string;
  season: string;
};

type MergeTokenKey = "company" | "sender_name" | "season";

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceToken(text: string, key: MergeTokenKey, value: string): string {
  const re = new RegExp(`\\{\\{\\s*${escapeRegExp(key)}\\s*\\}\\}`, "gi");
  return text.replace(re, value);
}

export function mergeOutreachTemplate(template: string, ctx: MergeOutreachContext): string {
  let out = template;
  out = replaceToken(out, "company", ctx.recipientCompany);
  out = replaceToken(out, "sender_name", ctx.senderName);
  out = replaceToken(out, "season", ctx.season);
  return out;
}

export type OutreachLeadForMerge = {
  company: string;
};

/**
 * Merge stored campaign subject/body for one list row — use before `assembleOutreachEmailBodies`
 * when implementing server or worker sends.
 */
export function mergeOutreachCampaignForLead(params: {
  templateSubject: string;
  templateBody: string;
  lead: OutreachLeadForMerge;
  senderDisplayName: string;
  racingSeason: string;
}): { subject: string; body: string } {
  const ctx: MergeOutreachContext = {
    recipientCompany: params.lead.company,
    senderName: params.senderDisplayName.trim(),
    season: params.racingSeason.trim(),
  };
  return {
    subject: mergeOutreachTemplate(params.templateSubject, ctx),
    body: mergeOutreachTemplate(params.templateBody, ctx),
  };
}
