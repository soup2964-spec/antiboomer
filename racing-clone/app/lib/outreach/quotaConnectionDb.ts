import type { SupabaseClient } from "@supabase/supabase-js";
import { utcTodayDateString } from "./sendQuota";
import { effectiveWarmupDailyCap, type WarmupMailboxState } from "./warmupSchedule";

export async function getConnectionSendsToday(
  supabase: SupabaseClient,
  clerkUserId: string,
  connectionId: string,
): Promise<number> {
  const date = utcTodayDateString();
  const { data, error } = await supabase
    .from("user_outreach_connection_daily_sends")
    .select("sent_count")
    .eq("clerk_user_id", clerkUserId)
    .eq("connection_id", connectionId)
    .eq("send_date", date)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return typeof data?.sent_count === "number" ? data.sent_count : 0;
}

export async function tryIncrementConnectionSends(
  supabase: SupabaseClient,
  clerkUserId: string,
  connectionId: string,
  delta: number,
  warmup: WarmupMailboxState,
): Promise<
  | { ok: true; newTotal: number }
  | { ok: false; reason: "over_limit"; sent: number; limit: number }
> {
  if (delta < 0) {
    throw new Error("tryIncrementConnectionSends: delta must be non-negative");
  }
  if (!warmup.warmupEnabled || !warmup.warmupStartedAt) {
    if (delta === 0) return { ok: true, newTotal: 0 };
    throw new Error("tryIncrementConnectionSends: warmup must be enabled to reserve");
  }

  const limit = effectiveWarmupDailyCap(warmup);
  if (delta === 0) {
    const sent = await getConnectionSendsToday(supabase, clerkUserId, connectionId);
    return { ok: true, newTotal: sent };
  }

  const date = utcTodayDateString();
  const { data: row, error: readErr } = await supabase
    .from("user_outreach_connection_daily_sends")
    .select("sent_count")
    .eq("clerk_user_id", clerkUserId)
    .eq("connection_id", connectionId)
    .eq("send_date", date)
    .maybeSingle();

  if (readErr) throw new Error(readErr.message);

  const current = typeof row?.sent_count === "number" ? row.sent_count : 0;
  if (current + delta > limit) {
    return { ok: false, reason: "over_limit", sent: current, limit };
  }

  const next = current + delta;
  const { error: writeErr } = await supabase.from("user_outreach_connection_daily_sends").upsert(
    {
      clerk_user_id: clerkUserId,
      connection_id: connectionId,
      send_date: date,
      sent_count: next,
    },
    { onConflict: "clerk_user_id,connection_id,send_date" },
  );

  if (writeErr) throw new Error(writeErr.message);
  return { ok: true, newTotal: next };
}

export async function refundConnectionSends(
  supabase: SupabaseClient,
  clerkUserId: string,
  connectionId: string,
  delta: number,
): Promise<void> {
  if (delta <= 0) return;
  const date = utcTodayDateString();
  const { data: row, error: readErr } = await supabase
    .from("user_outreach_connection_daily_sends")
    .select("sent_count")
    .eq("clerk_user_id", clerkUserId)
    .eq("connection_id", connectionId)
    .eq("send_date", date)
    .maybeSingle();

  if (readErr) {
    console.error("[refundConnectionSends]", readErr.message);
    return;
  }
  const current = typeof row?.sent_count === "number" ? row.sent_count : 0;
  const next = Math.max(0, current - delta);
  const { error: writeErr } = await supabase.from("user_outreach_connection_daily_sends").upsert(
    {
      clerk_user_id: clerkUserId,
      connection_id: connectionId,
      send_date: date,
      sent_count: next,
    },
    { onConflict: "clerk_user_id,connection_id,send_date" },
  );
  if (writeErr) {
    console.error("[refundConnectionSends] write", writeErr.message);
  }
}
