import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripeServer } from "@/app/lib/stripe/server";
import { resolveTierFromPriceId } from "@/app/lib/stripe/prices";
import { upsertUserSubscription } from "@/app/lib/userSubscription";

function inferPlanTier(value: string | null | undefined): "amateur" | "pro" | null {
  if (value === "amateur" || value === "pro") return value;
  return null;
}

function subscriptionIdFromSession(session: Stripe.Checkout.Session): string | null {
  const sub = session.subscription;
  if (typeof sub === "string" && sub.length > 0) return sub;
  if (sub && typeof sub === "object" && "id" in sub && typeof sub.id === "string") return sub.id;
  return null;
}

function customerIdFromSession(session: Stripe.Checkout.Session): string | null {
  const c = session.customer;
  if (typeof c === "string" && c.length > 0) return c;
  if (c && typeof c === "object" && "id" in c && typeof c.id === "string") return c.id;
  return null;
}

/** Subscription Checkout often uses `no_payment_required` when there is a trial or $0 due today — not `paid`. */
function isCheckoutSessionPaymentSatisfied(session: Stripe.Checkout.Session): boolean {
  return (
    session.payment_status === "paid" || session.payment_status === "no_payment_required"
  );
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

  let sessionId: string | undefined;
  try {
    const body = (await req.json()) as { sessionId?: string };
    sessionId = body.sessionId;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!sessionId) {
    return NextResponse.json({ error: "sessionId is required." }, { status: 400 });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items.data.price", "subscription"],
    });

    const owner =
      (typeof session.client_reference_id === "string" ? session.client_reference_id : null) ??
      (typeof session.metadata?.clerk_user_id === "string" ? session.metadata.clerk_user_id : null);
    if (owner !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (session.mode !== "subscription" || session.status !== "complete") {
      return NextResponse.json(
        { error: "Checkout is not complete yet." },
        { status: 409 },
      );
    }

    if (!isCheckoutSessionPaymentSatisfied(session)) {
      return NextResponse.json(
        { error: "Checkout payment is not satisfied yet." },
        { status: 409 },
      );
    }

    const linePriceId = session.line_items?.data[0]?.price?.id ?? null;
    const metadataPriceId =
      typeof session.metadata?.stripe_price_id === "string" ? session.metadata.stripe_price_id : null;

    const tier =
      resolveTierFromPriceId(linePriceId) ??
      resolveTierFromPriceId(metadataPriceId) ??
      inferPlanTier(session.metadata?.plan_tier);

    if (!tier) {
      return NextResponse.json(
        { error: "Could not resolve plan tier from checkout session." },
        { status: 422 },
      );
    }

    const customerId = customerIdFromSession(session);
    const subscriptionId = subscriptionIdFromSession(session);

    const result = await upsertUserSubscription(userId, tier, {
      customerId,
      subscriptionId,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: `Failed to persist subscription state: ${result.message}` },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[stripe checkout-success]", error);
    return NextResponse.json(
      { error: "Failed to verify checkout session." },
      { status: 500 },
    );
  }
}
