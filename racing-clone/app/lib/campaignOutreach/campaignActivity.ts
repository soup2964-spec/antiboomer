import type { CampaignOutreachState } from "@/app/types/campaignOutreach";
import type { SavedEmailList } from "@/app/types/emailList";

export type EmailAccountLike = { id: string };

/**
 * Campaign is "active" (ready to send) when at least one saved list is included and a valid sender is selected.
 */
export function isOutreachCampaignActive(
  campaign: Pick<CampaignOutreachState, "includedListIds" | "senderAccountId">,
  lists: SavedEmailList[],
  accounts: EmailAccountLike[],
): boolean {
  if (!campaign.senderAccountId) return false;
  if (!accounts.some((a) => a.id === campaign.senderAccountId)) return false;
  const listIds = new Set(lists.map((l) => l.id));
  const included = campaign.includedListIds.filter((id) => listIds.has(id));
  return included.length > 0;
}

/** Configured and marked live — eligible for automated dispatch sends. */
export function isOutreachCampaignLive(
  campaign: Pick<CampaignOutreachState, "includedListIds" | "senderAccountId" | "outreachLive">,
  lists: SavedEmailList[],
  accounts: EmailAccountLike[],
): boolean {
  return Boolean(campaign.outreachLive) && isOutreachCampaignActive(campaign, lists, accounts);
}

/** Fully configured for sending but user has not gone live yet (no automated sends). */
export function isOutreachCampaignReadyNotLive(
  campaign: Pick<CampaignOutreachState, "includedListIds" | "senderAccountId" | "outreachLive">,
  lists: SavedEmailList[],
  accounts: EmailAccountLike[],
): boolean {
  return (
    isOutreachCampaignActive(campaign, lists, accounts) &&
    !campaign.outreachLive
  );
}

/**
 * True when the user has started configuring but the campaign is not send-ready.
 */
export function isOutreachCampaignDraft(
  campaign: Pick<CampaignOutreachState, "includedListIds" | "senderAccountId">,
  lists: SavedEmailList[],
  accounts: EmailAccountLike[],
): boolean {
  if (isOutreachCampaignActive(campaign, lists, accounts)) return false;
  const listIds = new Set(lists.map((l) => l.id));
  const hasIncludedList = campaign.includedListIds.some((id) => listIds.has(id));
  const hasSenderPick =
    campaign.senderAccountId !== null &&
    accounts.some((a) => a.id === campaign.senderAccountId);
  return hasIncludedList || hasSenderPick;
}
