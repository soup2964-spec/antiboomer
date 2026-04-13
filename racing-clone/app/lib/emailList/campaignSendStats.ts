import type { CampaignOutreachState } from "@/app/types/campaignOutreach";
import type { SavedEmailList } from "@/app/types/emailList";
import { isVerifiedSafeLead } from "@/app/lib/emailList/campaignVerifiedLeads";

/**
 * Unique verified-safe recipients across included lists vs sent set for this campaign.
 * Dedupes by lowercased email so overlap across lists is not double-counted.
 */
export function getCampaignSendProgress(
  payload: CampaignOutreachState,
  includedLists: SavedEmailList[],
): { audience: number; sent: number; pending: number } {
  const audienceEmails = new Set<string>();
  for (const list of includedLists) {
    for (const lead of list.leads) {
      if (!isVerifiedSafeLead(lead)) continue;
      const em = lead.email?.trim().toLowerCase();
      if (em) audienceEmails.add(em);
    }
  }
  const sentSet = new Set(
    payload.sentRecipientEmails.map((e) => e.trim().toLowerCase()).filter(Boolean),
  );
  let sent = 0;
  for (const em of audienceEmails) {
    if (sentSet.has(em)) sent++;
  }
  const audience = audienceEmails.size;
  return {
    audience,
    sent,
    pending: Math.max(0, audience - sent),
  };
}
