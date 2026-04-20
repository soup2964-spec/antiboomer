/**
 * Replace outreach merge tokens in subject/body when sending or previewing.
 *
 * - {{company}} → prospect business from the lead row
 * - {{First_Name}} → first word of contact name from the lead row (fallback: "there")
 * - {{sender_name}} → signed-in user's display name (or fallback)
 * - {{season}} → your campaign season
 */

export type MergeOutreachContext = {
  recipientCompany: string;
  recipientFirstName: string;
  senderName: string;
  season: string;
};

type MergeTokenKey = "company" | "sender_name" | "season" | "First_Name";

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** First word of contact name, or "there" when missing — matches send-time greeting fallback. */
export function firstNameFromLeadName(contactName: string | undefined): string {
  const t = contactName?.trim() ?? "";
  if (!t) return "there";
  const first = t.split(/\s+/)[0] ?? "";
  return first || "there";
}

function replaceToken(text: string, key: MergeTokenKey, value: string): string {
  const re = new RegExp(`\\{\\{\\s*${escapeRegExp(key)}\\s*\\}\\}`, "gi");
  return text.replace(re, value);
}

export function mergeOutreachTemplate(template: string, ctx: MergeOutreachContext): string {
  let out = template;
  out = replaceToken(out, "company", ctx.recipientCompany);
  out = replaceToken(out, "First_Name", ctx.recipientFirstName);
  out = replaceToken(out, "sender_name", ctx.senderName);
  out = replaceToken(out, "season", ctx.season);
  return out;
}

export type OutreachLeadForMerge = {
  company: string;
  /** Contact name from the list row — used for {{First_Name}} */
  name?: string;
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
    recipientFirstName: firstNameFromLeadName(params.lead.name),
    senderName: params.senderDisplayName.trim(),
    season: params.racingSeason.trim(),
  };
  return {
    subject: mergeOutreachTemplate(params.templateSubject, ctx),
    body: mergeOutreachTemplate(params.templateBody, ctx),
  };
}
