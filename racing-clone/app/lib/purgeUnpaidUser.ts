import type { SupabaseClient } from "@supabase/supabase-js";
import { clerkClient } from "@clerk/nextjs/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";

export type UserSubscriptionPurgeRow = {
  clerk_user_id: string;
  trial_started_at: string | null;
  plan_tier: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
};

export function unpaidPurgeGraceMinutes(): number {
  const raw = process.env.UNPAID_USER_PURGE_MINUTES;
  const n = raw ? Number.parseInt(raw, 10) : 30;
  if (!Number.isFinite(n) || n < 1) return 30;
  return Math.min(n, 24 * 60);
}

export function isEligibleNeverPaidRow(row: UserSubscriptionPurgeRow): boolean {
  return (
    row.plan_tier === "free" &&
    row.stripe_subscription_id == null &&
    row.stripe_customer_id == null &&
    row.trial_started_at != null
  );
}

export async function deleteSupabaseDataForClerkUser(
  supabase: SupabaseClient,
  clerkUserId: string,
): Promise<void> {
  const tables = [
    "email_outreach_suppressions",
    "email_connections",
    "user_outreach_daily_sends",
    "user_outreach_campaigns",
    "user_campaign_outreach",
    "email_verification_usage",
    "saved_email_lists",
    "user_onboarding",
    "user_subscription",
  ] as const;

  for (const table of tables) {
    const { error } = await supabase.from(table).delete().eq("clerk_user_id", clerkUserId);
    if (error) {
      console.error(`[purge user supabase] ${table}`, error.message);
      throw new Error(`Supabase delete failed: ${table}`);
    }
  }
}

export async function appendUnpaidPurgeLog(params: {
  clerkUserId: string;
  email: string | null;
  trialStartedAt: string | null;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new Error("Supabase admin not configured");

  const { error } = await supabase.from("unpaid_user_purge_log").insert({
    clerk_user_id: params.clerkUserId,
    email: params.email,
    trial_started_at: params.trialStartedAt,
    purged_at: new Date().toISOString(),
  });

  if (error) {
    console.error("[unpaid_user_purge_log]", error.message);
    throw new Error("Failed to write unpaid_user_purge_log");
  }
}

/** Removes the Clerk user record; their sign-in identity and all email addresses are deleted from Clerk. */
export async function deleteClerkUser(clerkUserId: string): Promise<void> {
  const client = await clerkClient();
  try {
    await client.users.deleteUser(clerkUserId);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/not found|404|resource_not_found/i.test(msg)) return;
    throw e;
  }
}
