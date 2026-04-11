/**
 * Shared daily outreach send cap per user (UTC day), regardless of how many campaigns are active.
 * Actual sends should call tryIncrementOutreachSends before SMTP; UI reads getOutreachQuotaState.
 */

export const MAX_OUTREACH_SENDS_PER_DAY = 50;

export function utcTodayDateString(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export type OutreachQuotaState = {
  limit: number;
  sentToday: number;
  remainingToday: number;
  sendDateUtc: string;
};

export function buildQuotaState(sentToday: number, sendDateUtc?: string): OutreachQuotaState {
  const capped = Math.max(0, Math.min(sentToday, MAX_OUTREACH_SENDS_PER_DAY));
  return {
    limit: MAX_OUTREACH_SENDS_PER_DAY,
    sentToday: capped,
    remainingToday: Math.max(0, MAX_OUTREACH_SENDS_PER_DAY - capped),
    sendDateUtc: sendDateUtc ?? utcTodayDateString(),
  };
}
