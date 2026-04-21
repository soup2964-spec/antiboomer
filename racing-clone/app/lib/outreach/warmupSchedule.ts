import { MAX_OUTREACH_SENDS_PER_DAY } from "@/app/lib/outreach/sendQuota";

/**
 * Rising daily cap per mailbox while "warmup" is on — mimics a conservative reputation ramp.
 * Full peer-network warmup (opens/replies/spam rescue) requires a dedicated provider; this only
 * limits cold volume so ISPs see gradual sending.
 */
const WARMUP_DAILY_CAPS: readonly number[] = [
  3, 5, 5, 8, 8, 10, 12, 15, 18, 22, 28, 35, 42, MAX_OUTREACH_SENDS_PER_DAY,
];

export type WarmupMailboxState = {
  warmupEnabled: boolean;
  warmupStartedAt: string | null;
};

function utcDayIndex(sinceIso: string, now = new Date()): number {
  const start = Date.parse(sinceIso);
  if (!Number.isFinite(start)) return 0;
  const ms = now.getTime() - start;
  if (ms < 0) return 0;
  return Math.floor(ms / 86_400_000);
}

/** 1-based day for UI ("Day 1 of warmup"). */
export function warmupDayNumber(state: WarmupMailboxState, now = new Date()): number | null {
  if (!state.warmupEnabled || !state.warmupStartedAt) return null;
  return utcDayIndex(state.warmupStartedAt, now) + 1;
}

export function effectiveWarmupDailyCap(state: WarmupMailboxState, now = new Date()): number {
  if (!state.warmupEnabled || !state.warmupStartedAt) {
    return MAX_OUTREACH_SENDS_PER_DAY;
  }
  const day = utcDayIndex(state.warmupStartedAt, now);
  const idx = Math.min(day, WARMUP_DAILY_CAPS.length - 1);
  return Math.min(WARMUP_DAILY_CAPS[idx]!, MAX_OUTREACH_SENDS_PER_DAY);
}

export function warmupSchedulePreview(): number[] {
  return [...WARMUP_DAILY_CAPS];
}
