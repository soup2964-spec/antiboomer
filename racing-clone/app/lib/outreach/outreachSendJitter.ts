function parseEnvMs(key: string, fallback: number): number {
  const v = process.env[key]?.trim();
  if (!v) return fallback;
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.trunc(n));
}

function parseEnvFloat(key: string, fallback: number): number {
  const v = process.env[key]?.trim();
  if (!v) return fallback;
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return n;
}

async function sleepMs(ms: number): Promise<void> {
  if (ms <= 0) return;
  await new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** Standard normal N(0,1) via Box–Muller. */
function gaussian(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

/**
 * Human-ish delay: log-normal-ish gaps (bursts + longer tails), uneven typing jitter,
 * occasional short "distraction" pauses — then clamped to [min,max].
 *
 * Env:
 * - OUTREACH_SEND_JITTER_MS_MIN / OUTREACH_SEND_JITTER_MS_MAX — hard bounds (MAX=0 disables).
 * - OUTREACH_SEND_JITTER_SIGMA — log-normal spread (default ~0.72; higher = wilder).
 * - OUTREACH_SEND_DISTRACTION_CHANCE — 0–1, extra pause probability (default 0.11).
 */
function sampleHumanDelayMs(lo: number, hi: number): number {
  if (hi <= lo) return lo;

  const sigma = clamp(parseEnvFloat("OUTREACH_SEND_JITTER_SIGMA", 0.72), 0.25, 1.5);
  /** Geometric mean of bounds ≈ “typical” scale between shortest and longest acceptable pause. */
  const median = Math.sqrt(lo * hi);
  let ms = Math.exp(Math.log(median) + sigma * gaussian());

  /** Uneven “typing / UI” jitter — humans rarely land on round seconds. */
  ms += Math.random() * 1_100 + Math.random() * 400;

  /** Occasional longer pause (tab switch, reading next lead) before clamp. */
  const distractionP = clamp(parseEnvFloat("OUTREACH_SEND_DISTRACTION_CHANCE", 0.11), 0, 0.5);
  if (Math.random() < distractionP) {
    const extra = 3_500 + Math.random() * 16_500 + gaussian() * 900;
    ms += Math.max(0, extra);
  }

  return Math.round(clamp(ms, lo, hi));
}

export type OutreachSendJitterProfile = "default" | "warmup";

/**
 * Waits a human-like random interval before each outreach SMTP send (cron, batches).
 * Set OUTREACH_SEND_JITTER_MS_MAX=0 to disable.
 * `warmup` uses slower gaps by default (override with OUTREACH_WARMUP_JITTER_MS_*).
 */
export async function delayBeforeOutreachSend(
  opts?: { profile?: OutreachSendJitterProfile },
): Promise<void> {
  const profile = opts?.profile ?? "default";
  const min =
    profile === "warmup"
      ? parseEnvMs("OUTREACH_WARMUP_JITTER_MS_MIN", 4_500)
      : parseEnvMs("OUTREACH_SEND_JITTER_MS_MIN", 1_800);
  const max =
    profile === "warmup"
      ? parseEnvMs("OUTREACH_WARMUP_JITTER_MS_MAX", 28_000)
      : parseEnvMs("OUTREACH_SEND_JITTER_MS_MAX", 14_000);
  if (max <= 0) return;
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  await sleepMs(sampleHumanDelayMs(lo, hi));
}
