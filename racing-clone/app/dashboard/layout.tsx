import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import DashboardShell from "@/app/components/dashboard/DashboardShell";
import { CampaignOutreachProvider } from "@/app/contexts/CampaignOutreachContext";
import { ConnectedEmailsProvider } from "@/app/contexts/ConnectedEmailsContext";
import { FindEmailsSearchProvider } from "@/app/contexts/FindEmailsSearchContext";
import { SavedEmailListsProvider } from "@/app/contexts/SavedEmailListsContext";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { isSubscriptionPlanTier } from "@/app/lib/subscriptionPlan";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/signin");
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    // Deny by default if we cannot verify subscription state.
    redirect("/onboarding?checkout=required");
  }

  const { data } = await supabase
    .from("user_subscription")
    .select("plan_tier")
    .eq("clerk_user_id", userId)
    .maybeSingle();

  const tier = isSubscriptionPlanTier(data?.plan_tier) ? data.plan_tier : "free";
  if (tier === "free") {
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
