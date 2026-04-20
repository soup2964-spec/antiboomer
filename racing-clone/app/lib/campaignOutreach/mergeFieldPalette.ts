/**
 * Merge-field tokens available in the template editor (click or drag into subject/body).
 * {{company}} is the prospect's business name from your email list for each send.
 */

export type MergeFieldDef = {
  token: string;
  shortLabel: string;
  description: string;
  /** Shown more prominently — highlights their company token */
  primary?: boolean;
};

export const OUTREACH_MERGE_FIELDS: readonly MergeFieldDef[] = [
  {
    token: "{{company}}",
    shortLabel: "Their company",
    description: "Business you are emailing (from each list row)",
    primary: true,
  },
  {
    token: "{{First_Name}}",
    shortLabel: "Their first name",
    description: "First word of contact name from each list row",
  },
  {
    token: "{{sender_name}}",
    shortLabel: "Your name",
    description: "From your account profile",
  },
  {
    token: "{{season}}",
    shortLabel: "Season",
    description: "Racing season year below",
  },
] as const;
