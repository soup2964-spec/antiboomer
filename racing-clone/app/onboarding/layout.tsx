import { auth } from "@clerk/nextjs/server";
import { ensureUnpaidTrialStarted } from "@/app/lib/userTrial";

/** Start unpaid trial clock as soon as signed-in users land on onboarding (not only via /api/me/subscription). */
export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  if (userId) await ensureUnpaidTrialStarted(userId);
  return <>{children}</>;
}
