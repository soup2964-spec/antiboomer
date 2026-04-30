import { Suspense } from "react";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import DashboardShell from "@/app/components/dashboard/DashboardShell";
import { CampaignOutreachProvider } from "@/app/contexts/CampaignOutreachContext";
import { ConnectedEmailsProvider } from "@/app/contexts/ConnectedEmailsContext";
import { FindEmailsSearchProvider } from "@/app/contexts/FindEmailsSearchContext";
import { SavedEmailListsProvider } from "@/app/contexts/SavedEmailListsContext";
import { clerkPrimaryEmail } from "@/app/lib/clerkUserDisplay";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { isSubscriptionPlanTier } from "@/app/lib/subscriptionPlan";
import { effectiveSubscriptionTier } from "@/app/lib/subscriptionFullAccess";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { userId, sessionClaims } = await auth();
  if (!userId) {
    redirect("/signin");
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    // Deny by default if we cannot verify subscription state.
    redirect("/onboarding?checkout=required");
  }

  const [user, subscriptionRes] = await Promise.all([
    currentUser(),
    supabase
      .from("user_subscription")
      .select("plan_tier")
      .eq("clerk_user_id", userId)
      .maybeSingle(),
  ]);

  if (subscriptionRes.error) {
    redirect("/onboarding?checkout=required");
  }

  const { data } = subscriptionRes;
  const claimEmail =
    (typeof sessionClaims?.email === "string" ? sessionClaims.email : "") ||
    (typeof sessionClaims?.email_address === "string" ? sessionClaims.email_address : "");
  const primaryEmail = clerkPrimaryEmail(user) || claimEmail;

  const dbTier = isSubscriptionPlanTier(data?.plan_tier) ? data.plan_tier : "free";
  const tier = effectiveSubscriptionTier(dbTier, primaryEmail, userId);
  const authDebugEnabled = process.env.DEBUG_AUTH_REDIRECT === "1";
  if (authDebugEnabled) {
    console.info("[auth-redirect-debug] dashboard gate", {
      userId,
      claimEmail,
      primaryEmail,
      dbTier,
      effectiveTier: tier,
      hasSubscriptionRow: data != null,
    });
  }
  if (tier === "free") {
    if (authDebugEnabled) {
      console.info("[auth-redirect-debug] redirecting to onboarding", {
        userId,
        reason: "effective_tier_free",
      });
    }
    redirect("/onboarding?checkout=required");
  }

  return (
    <FindEmailsSearchProvider>
      <SavedEmailListsProvider>
        <ConnectedEmailsProvider>
          <CampaignOutreachProvider>
            <Suspense fallback={<div className="min-h-screen bg-base-200 animate-pulse" />}>
              <DashboardShell>{children}</DashboardShell>
            </Suspense>
          </CampaignOutreachProvider>
        </ConnectedEmailsProvider>
      </SavedEmailListsProvider>
    </FindEmailsSearchProvider>
  );
}
