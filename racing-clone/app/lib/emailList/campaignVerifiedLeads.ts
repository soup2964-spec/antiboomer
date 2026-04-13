import type { LeadRow } from "@/app/types/emailList";

/**
 * Contacts that passed email verification as safe to send (`emailVerification.status === "safe"`).
 * Campaign outreach should only target these.
 */
export function isVerifiedSafeLead(lead: LeadRow): boolean {
  if (!lead.email?.trim()) return false;
  return lead.emailVerification?.status === "safe";
}

export function countVerifiedSafeLeads(leads: LeadRow[]): number {
  return leads.reduce((n, l) => n + (isVerifiedSafeLead(l) ? 1 : 0), 0);
}

export function filterVerifiedSafeLeads(leads: LeadRow[]): LeadRow[] {
  return leads.filter(isVerifiedSafeLead);
}
