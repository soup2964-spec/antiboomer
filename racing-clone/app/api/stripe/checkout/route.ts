import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  getStripePriceId,
  type StripeBillingCycle,
  type StripePlanTier,
} from "@/app/lib/stripe/prices";
import { getStripeServer } from "@/app/lib/stripe/server";

type CheckoutBody = {
  tier?: string;
  billingCycle?: string;
  /** From `window.promotekit_referral` when PromoteKit is loaded (affiliate attribution). */
  promotekitReferral?: string;
};

function sanitizePromoteKitReferral(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, 500);
}

function parseTier(raw: string | undefined): StripePlanTier | null {
  return raw === "amateur" || raw === "pro" ? raw : null;
}

function parseBillingCycle(raw: string | undefined): StripeBillingCycle | null {
  return raw === "monthly" || raw === "yearly" ? raw : null;
}

function resolveAppUrl(req: Request): string {
  try {
    // Prefer the same origin that initiated checkout to preserve auth/session cookies on return.
    return new URL(req.url).origin;
  } catch {
    return (
      process.env.NEXT_PUBLIC_APP_URL ??
      process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
    );
  }
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const stripe = getStripeServer();
  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe is not configured on the server." },
      { status: 503 },
    );
  }

  let body: CheckoutBody;
  try {
    body = (await req.json()) as CheckoutBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const tier = parseTier(body.tier);
  const billingCycle = parseBillingCycle(body.billingCycle);
  if (!tier || !billingCycle) {
    return NextResponse.json(
      { error: "tier and billingCycle are required." },
      { status: 400 },
    );
  }

  const priceId = getStripePriceId(tier, billingCycle);
  if (!priceId) {
    return NextResponse.json(
      { error: `Missing Stripe price ID for ${tier}/${billingCycle}.` },
      { status: 500 },
    );
  }

  const promotekitReferral = sanitizePromoteKitReferral(body.promotekitReferral);

  const appUrl = resolveAppUrl(req);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      // When a promotion code makes the first charge $0 (e.g. 100% off), skip card collection.
      // If payment is required, behavior matches the default (collect payment method).
      payment_method_collection: "if_required",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/onboarding?checkout=cancelled`,
      client_reference_id: userId,
      metadata: {
        clerk_user_id: userId,
        plan_tier: tier,
        billing_cycle: billingCycle,
        stripe_price_id: priceId,
        ...(promotekitReferral ? { promotekit_referral: promotekitReferral } : {}),
      },
      subscription_data: {
        metadata: {
          clerk_user_id: userId,
          plan_tier: tier,
          billing_cycle: billingCycle,
          stripe_price_id: priceId,
          ...(promotekitReferral ? { promotekit_referral: promotekitReferral } : {}),
        },
      },
      allow_promotion_codes: true,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Stripe did not return a checkout URL." },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[stripe checkout]", error);
    return NextResponse.json(
      { error: "Failed to create Stripe Checkout session." },
      { status: 500 },
    );
  }
}
