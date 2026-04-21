import type { SupabaseClient } from "@supabase/supabase-js";
import {
  MAX_OUTREACH_SENDS_PER_DAY,
  utcTodayDateString,
  buildQuotaState,
  type OutreachQuotaState,
} from "./sendQuota";

export async function getOutreachQuotaForUser(
  supabase: SupabaseClient,
  clerkUserId: string,
): Promise<OutreachQuotaState> {
  const date = utcTodayDateString();
  const { data, error } = await supabase
    .from("user_outreach_daily_sends")
    .select("sent_count")
    .eq("clerk_user_id", clerkUserId)
    .eq("send_date", date)
    .maybeSingle();

  if (error) throw new Error(error.message);
  const sent = typeof data?.sent_count === "number" ? data.sent_count : 0;
  return buildQuotaState(sent, date);
}

/**
 * Reserve outbound slots before sending. Call once per batch from send APIs.
 * Not fully serializable under extreme concurrency; good enough for typical use.
 */
export async function tryIncrementOutreachSends(
  supabase: SupabaseClient,
  clerkUserId: string,
  delta: number,
): Promise<
  | { ok: true; newTotal: number }
  | { ok: false; reason: "over_limit"; sent: number; limit: number }
> {
  if (delta < 0) {
    throw new Error("tryIncrementOutreachSends: delta must be non-negative");
  }
  if (delta === 0) {
    const q = await getOutreachQuotaForUser(supabase, clerkUserId);
    return { ok: true, newTotal: q.sentToday };
  }

  const date = utcTodayDateString();
  const { data: row, error: readErr } = await supabase
    .from("user_outreach_daily_sends")
    .select("sent_count")
    .eq("clerk_user_id", clerkUserId)
    .eq("send_date", date)
    .maybeSingle();

  if (readErr) throw new Error(readErr.message);

  const current = typeof row?.sent_count === "number" ? row.sent_count : 0;
  if (current + delta > MAX_OUTREACH_SENDS_PER_DAY) {
    return {
      ok: false,
      reason: "over_limit",
      sent: current,
      limit: MAX_OUTREACH_SENDS_PER_DAY,
    };
  }

  const next = current + delta;
  const { error: writeErr } = await supabase.from("user_outreach_daily_sends").upsert(
    {
      clerk_user_id: clerkUserId,
      send_date: date,
      sent_count: next,
    },
    { onConflict: "clerk_user_id,send_date" },
  );

  if (writeErr) throw new Error(writeErr.message);
  return { ok: true, newTotal: next };
}

export async function refundOutreachSends(
  supabase: SupabaseClient,
  clerkUserId: string,
  delta: number,
): Promise<void> {
  if (delta <= 0) return;
  const date = utcTodayDateString();
  const { data: row, error: readErr } = await supabase
    .from("user_outreach_daily_sends")
    .select("sent_count")
    .eq("clerk_user_id", clerkUserId)
    .eq("send_date", date)
    .maybeSingle();

  if (readErr) {
    console.error("[refundOutreachSends]", readErr.message);
    return;
  }
  const current = typeof row?.sent_count === "number" ? row.sent_count : 0;
  const next = Math.max(0, current - delta);
  const { error: writeErr } = await supabase.from("user_outreach_daily_sends").upsert(
    {
      clerk_user_id: clerkUserId,
      send_date: date,
      sent_count: next,
    },
    { onConflict: "clerk_user_id,send_date" },
  );
  if (writeErr) {
    console.error("[refundOutreachSends] write", writeErr.message);
  }
}
