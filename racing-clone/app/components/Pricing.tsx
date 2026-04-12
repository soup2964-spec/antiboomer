"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  subscriptionPlanLabel,
  type SubscriptionPlanTier,
} from "@/app/lib/subscriptionPlan";

function CheckIcon({ compact }: { compact?: boolean }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={compact ? "w-3.5 h-3.5 text-success shrink-0" : "w-[18px] h-[18px] text-success shrink-0"}>
      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
    </svg>
  );
}

function InfoIcon({ tip, compact }: { tip: string; compact?: boolean }) {
  return (
    <div className="tooltip" data-tip={tip}>
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className={compact ? "w-3.5 h-3.5 stroke-current" : "w-4 h-4 stroke-current"}>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
  );
}

/** Shared bullets below the lookup count (Amateur vs Pro differ on first line only). */
const planFeaturesShared: { text: ReactNode; tip?: string }[] = [
  { text: "Automated email outreach" },
  { text: "Custom location ZIP code and niche search" },
  { text: "Inbox protection" },
  { text: "Live analytics tracking" },
  { text: "Custom Sponsor templates" },
  { text: "Human support" },
];

const amateurPlanFeatures: { text: ReactNode; tip?: string }[] = [
  { text: <><span className="font-bold">200 business email lookups</span></> },
  ...planFeaturesShared,
];

const proPlanFeatures: { text: ReactNode; tip?: string }[] = [
  { text: <><span className="font-bold">400 business email lookups</span></> },
  ...planFeaturesShared,
];

export type PricingCardsProps = {
  /** Tighter spacing and type scale for embedded flows (e.g. onboarding). */
  compact?: boolean;
  /**
   * Logged-in account: highlight the matching card and adjust CTAs.
   * Omit on marketing pages (default).
   */
  activePlan?: SubscriptionPlanTier;
  /** Fires when the user clicks a plan checkout / billing CTA (e.g. complete onboarding). */
  onPlanCtaClick?: () => void;
  /** Enables Stripe Checkout buttons (used by onboarding). */
  checkoutEnabled?: boolean;
  /** Handler for checkout button clicks. */
  onCheckout?: (args: { tier: "amateur" | "pro"; billingCycle: "monthly" | "yearly" }) => Promise<void> | void;
  /** Shows helper copy under the primary plan CTA button. */
  showFootnote?: boolean;
};

function PlanCardFooter({
  tier,
  yearly,
  activePlan,
  compact,
  onCtaClick,
  checkoutEnabled,
  onCheckout,
  showFootnote,
}: {
  tier: "amateur" | "pro";
  yearly: boolean;
  activePlan?: SubscriptionPlanTier;
  compact?: boolean;
  onCtaClick?: () => void;
  checkoutEnabled?: boolean;
  onCheckout?: (args: { tier: "amateur" | "pro"; billingCycle: "monthly" | "yearly" }) => Promise<void> | void;
  showFootnote?: boolean;
}) {
  const billingHref = "/dashboard/settings/billing";
  const btnPrimary = `btn btn-primary btn-block rounded-full group border-none font-medium ${
    compact ? "btn-sm min-h-9 text-sm" : "text-lg"
  }`;
  const btnOutline = `btn btn-outline btn-primary btn-block rounded-full font-medium ${
    compact ? "btn-sm min-h-9 text-sm" : "text-lg"
  }`;
  const footnoteClass = `flex items-center justify-center gap-1.5 text-center text-base-content/80 font-medium relative ${
    compact ? "text-[11px]" : "text-sm gap-2"
  }`;
  const shieldClass = compact ? "w-3.5 h-3.5 text-primary/70 shrink-0" : "w-5 h-5 text-primary/70";
  const billingCycle: "monthly" | "yearly" = yearly ? "yearly" : "monthly";

  if (activePlan === undefined) {
    if (checkoutEnabled && onCheckout) {
      return (
        <div className={compact ? "space-y-1.5" : "space-y-2"}>
          <button
            type="button"
            className={btnPrimary}
            onClick={async () => {
              onCtaClick?.();
              await onCheckout({ tier, billingCycle });
            }}
          >
            <div className="flex items-center justify-center gap-2">Subscribe →</div>
          </button>
          {showFootnote !== false && (
            <p className={footnoteClass}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={shieldClass}>
                <path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.75.75 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.094 8.016a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
              </svg>
              Secure checkout with Stripe
            </p>
          )}
        </div>
      );
    }
    return (
      <div className={compact ? "space-y-1.5" : "space-y-2"}>
        <Link href="/signin" className={btnPrimary} onClick={() => onCtaClick?.()}>
          <div className="flex items-center justify-center gap-2">Try it now</div>
        </Link>
        {showFootnote !== false && (
          <p className={footnoteClass}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={shieldClass}>
              <path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.75.75 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.094 8.016a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
            </svg>
            $0.00 due today, cancel anytime
          </p>
        )}
      </div>
    );
  }

  const isCurrent =
    (tier === "amateur" && activePlan === "amateur") ||
    (tier === "pro" && activePlan === "pro");

  if (isCurrent) {
    return (
      <div className={compact ? "space-y-1.5" : "space-y-2"}>
        <button type="button" disabled className={`${btnPrimary} btn-disabled opacity-80 cursor-default`}>
          Current plan
        </button>
        <p className={`${footnoteClass} text-base-content/70`}>
          Changes and renewal in{" "}
          <Link href={billingHref} className="link link-primary font-semibold">
            Billing
          </Link>
        </p>
      </div>
    );
  }

  if (activePlan === "free") {
    return (
      <div className={compact ? "space-y-1.5" : "space-y-2"}>
        <Link href={billingHref} className={btnPrimary} onClick={() => onCtaClick?.()}>
          <div className="flex items-center justify-center gap-2">Subscribe →</div>
        </Link>
        <p className={footnoteClass}>
          <Link href={billingHref} className="link link-primary">
            Open billing
          </Link>{" "}
          to choose {tier === "amateur" ? "Amateur" : "Pro"}.
        </p>
      </div>
    );
  }

  return (
    <div className={compact ? "space-y-1.5" : "space-y-2"}>
      <Link href={billingHref} className={btnOutline} onClick={() => onCtaClick?.()}>
        <div className="flex items-center justify-center gap-2">Change plan in billing</div>
      </Link>
      <p className={`${footnoteClass} text-base-content/70`}>
        Upgrades, downgrades, and invoices in{" "}
        <Link href={billingHref} className="link link-primary font-semibold">
          Billing
        </Link>
      </p>
    </div>
  );
}

/** Same markup as the landing page pricing block (used by onboarding quiz for parity). */
export function PricingCards({
  compact = false,
  activePlan,
  onPlanCtaClick,
  checkoutEnabled = false,
  onCheckout,
  showFootnote = true,
}: PricingCardsProps) {
  const [yearly, setYearly] = useState(false);
  const accountMode = activePlan !== undefined;
  const isCurrentAmateur = accountMode && activePlan === "amateur";
  const isCurrentPro = accountMode && activePlan === "pro";

  return (
    <div
      className={
        compact
          ? "py-6 px-3 sm:px-5 max-w-4xl mx-auto"
          : "py-24 px-8 max-w-7xl mx-auto"
      }
    >
        {accountMode && (
          <div
            role="status"
            className={`mb-4 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-left ${
              compact ? "text-sm" : "text-base"
            }`}
          >
            <p className="font-semibold text-base-content">Your plan</p>
            <p className="text-base-content/80 mt-0.5">
              You&apos;re on the <span className="font-semibold text-primary">{subscriptionPlanLabel(activePlan)}</span>{" "}
              plan{activePlan === "free" ? " — pick a paid tier below when you&apos;re ready." : "."}
            </p>
          </div>
        )}

        <div className={`flex flex-col text-center w-full ${compact ? "mb-3" : "mb-6"}`}>
          <p className={`font-medium text-primary ${compact ? "mb-2 text-sm" : "mb-8"}`}>Pricing</p>
          <h2
            className={`font-bold tracking-tight ${
              compact ? "text-xl sm:text-2xl lg:text-3xl" : "text-3xl lg:text-5xl"
            }`}
          >
            Get more views, with less effort.
          </h2>
          <div className={compact ? "mt-5" : "mt-20"}>
            <div
              className={`flex flex-col sm:flex-row justify-center items-center ${compact ? "mb-3 gap-3" : "mb-8 gap-4"}`}
            >
              <div className={`join border border-base-content/20 rounded-full bg-base-100 p-1 ${compact ? "w-52" : "w-64"}`}>
                <button
                  type="button"
                  className={`btn join-item flex-1 ${compact ? "btn-xs min-h-8" : "btn-sm"} ${!yearly ? "btn-primary" : "btn-ghost"}`}
                  onClick={() => setYearly(false)}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  className={`btn join-item flex-1 relative ${compact ? "btn-xs min-h-8" : "btn-sm"} ${yearly ? "btn-primary" : "btn-ghost"}`}
                  onClick={() => setYearly(true)}
                >
                  Yearly
                  <span
                    className={`absolute bg-accent animate-bounce text-secondary-content rounded-full whitespace-nowrap ${
                      compact
                        ? "-top-2 -right-2 text-[10px] px-1 py-px"
                        : "-top-3 -right-3 text-[12px] px-1 py-0.5"
                    }`}
                  >
                    1 month free
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          className={`relative flex flex-col md:flex-row justify-center ${compact ? "gap-4 md:gap-5" : "gap-8"}`}
        >
          {/* Amateur Plan */}
          <div className={`relative w-full ${compact ? "max-w-[19rem] mx-auto md:mx-0" : "max-w-lg"}`}>
            <div
              className={`relative shadow-md flex flex-col h-full z-10 bg-base-100 rounded-lg border-2 shadow-xl ${
                isCurrentAmateur
                  ? "border-success ring-2 ring-success/25"
                  : "border-primary"
              } ${compact ? "gap-3 p-4 lg:gap-4" : "gap-5 lg:gap-8 p-8"}`}
            >
              <div className="flex justify-between items-center gap-2">
                <div>
                  <p className={`font-bold ${compact ? "text-sm lg:text-base" : "text-lg lg:text-xl"}`}>
                    Amateur
                    {isCurrentAmateur ? (
                      <span
                        className={`ml-1.5 bg-success text-success-content font-semibold rounded-xl inline-block ${
                          compact ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-1"
                        }`}
                      >
                        Your plan
                      </span>
                    ) : (
                      <span
                        className={`ml-1.5 bg-primary text-white font-semibold rounded-xl inline-block ${
                          compact ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-1"
                        }`}
                      >
                        Most popular
                      </span>
                    )}
                  </p>
                  <p className={`text-base-content/80 ${compact ? "mt-1 text-xs" : "mt-2"}`}>Best for growing creators</p>
                </div>
              </div>
              <div className="flex flex-col gap-0.5">
                <div className="flex items-end gap-1">
                  <p className={`tracking-tight font-extrabold ${compact ? "text-3xl" : "text-5xl"}`}>
                    ${yearly ? "8.99" : "9.99"}
                  </p>
                  <div className="flex flex-col justify-end mb-0.5">
                    <p className="text-xs text-base-content/60 uppercase font-semibold">
                      <span className={`font-normal lowercase ${compact ? "text-sm" : "text-lg"}`}>/month</span>
                    </p>
                  </div>
                </div>
              </div>
              <ul
                className={`leading-relaxed flex-1 ${compact ? "space-y-1 text-xs" : "space-y-2.5 text-base"}`}
              >
                {amateurPlanFeatures.map((f, i) => (
                  <li key={i} className={`flex ${compact ? "items-start gap-1.5" : "items-center gap-2"}`}>
                    <CheckIcon compact={compact} />
                    <span>{f.text}</span>
                    {f.tip && <InfoIcon tip={f.tip} compact={compact} />}
                  </li>
                ))}
              </ul>
              <PlanCardFooter
                tier="amateur"
                yearly={yearly}
                activePlan={activePlan}
                compact={compact}
                onCtaClick={onPlanCtaClick}
                checkoutEnabled={checkoutEnabled}
                onCheckout={onCheckout}
                showFootnote={showFootnote}
              />
            </div>
          </div>

          {/* Pro Plan */}
          <div className={`relative w-full ${compact ? "max-w-[19rem] mx-auto md:mx-0" : "max-w-lg"}`}>
            <div
              className={`relative shadow-md flex flex-col h-full z-10 bg-base-100 rounded-lg ${
                accountMode
                  ? isCurrentPro
                    ? "border-2 border-success ring-2 ring-success/25 shadow-xl"
                    : "border border-base-300"
                  : ""
              } ${compact ? "gap-3 p-4 lg:gap-4" : "gap-5 lg:gap-8 p-8"}`}
            >
              <div className="flex justify-between items-center gap-2">
                <div>
                  <p className={`font-bold ${compact ? "text-sm lg:text-base" : "text-lg lg:text-xl"}`}>
                    Pro
                    {isCurrentPro ? (
                      <span
                        className={`ml-1.5 bg-success text-success-content font-semibold rounded-xl inline-block ${
                          compact ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-1"
                        }`}
                      >
                        Your plan
                      </span>
                    ) : (
                      <span
                        className={`ml-1.5 bg-primary text-white font-semibold rounded-xl inline-block ${
                          compact ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-1"
                        }`}
                      >
                        Best deal
                      </span>
                    )}
                  </p>
                  <p className={`text-base-content/80 ${compact ? "mt-1 text-xs" : "mt-2"}`}>Best for scaling brands</p>
                </div>
              </div>
              <div className="flex flex-col gap-0.5">
                <div className="flex items-end gap-1">
                  <p className={`tracking-tight font-extrabold ${compact ? "text-3xl" : "text-5xl"}`}>
                    ${yearly ? "24.99" : "29.99"}
                  </p>
                  <div className="flex flex-col justify-end mb-0.5">
                    <p className="text-xs text-base-content/60 uppercase font-semibold">
                      <span className={`font-normal lowercase ${compact ? "text-sm" : "text-lg"}`}>/month</span>
                    </p>
                  </div>
                </div>
              </div>
              <ul
                className={`leading-relaxed flex-1 ${compact ? "space-y-1 text-xs" : "space-y-2.5 text-base"}`}
              >
                {proPlanFeatures.map((f, i) => (
                  <li key={i} className={`flex ${compact ? "items-start gap-1.5" : "items-center gap-2"}`}>
                    <CheckIcon compact={compact} />
                    <span>{f.text}</span>
                    {f.tip && <InfoIcon tip={f.tip} compact={compact} />}
                  </li>
                ))}
              </ul>
              <PlanCardFooter
                tier="pro"
                yearly={yearly}
                activePlan={activePlan}
                compact={compact}
                onCtaClick={onPlanCtaClick}
                checkoutEnabled={checkoutEnabled}
                onCheckout={onCheckout}
                showFootnote={showFootnote}
              />
            </div>
          </div>
        </div>

    </div>
  );
}

export default function Pricing() {
  return (
    <section className="bg-base-200/30 overflow-hidden" id="pricing">
      <PricingCards showFootnote={false} />
    </section>
  );
}
