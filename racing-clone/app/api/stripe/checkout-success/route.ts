import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getStripeServer } from "@/app/lib/stripe/server";
import { resolveTierFromPriceId } from "@/app/lib/stripe/prices";
import { upsertUserSubscription } from "@/app/lib/userSubscription";

function inferPlanTier(value: string | null | undefined): "amateur" | "pro" | null {
  if (value === "amateur" || value === "pro") return value;
  return null;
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

    if (session.mode !== "subscription" || session.payment_status !== "paid") {
      return NextResponse.json(
        { error: "Checkout is not paid yet." },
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

    const customerId = typeof session.customer === "string" ? session.customer : null;
    const subscriptionId =
      typeof session.subscription === "string" ? session.subscription : null;

    const result = await upsertUserSubscription(userId, tier, {
      customerId,
      subscriptionId,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: "Failed to persist subscription state." },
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
