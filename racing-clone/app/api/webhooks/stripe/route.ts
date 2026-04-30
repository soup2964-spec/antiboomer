import Stripe from "stripe";
import { NextResponse } from "next/server";
import { resolveTierFromPriceId } from "@/app/lib/stripe/prices";
import { getStripeServer } from "@/app/lib/stripe/server";
import { upsertUserSubscription } from "@/app/lib/userSubscription";

function getHeaderSignature(req: Request): string | null {
  return req.headers.get("stripe-signature");
}

function pickClerkUserId(session: Stripe.Checkout.Session): string | null {
  if (typeof session.client_reference_id === "string" && session.client_reference_id.length > 0) {
    return session.client_reference_id;
  }
  if (typeof session.metadata?.clerk_user_id === "string" && session.metadata.clerk_user_id.length > 0) {
    return session.metadata.clerk_user_id;
  }
  return null;
}

export async function POST(req: Request) {
  const stripe = getStripeServer();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook is not configured." },
      { status: 503 },
    );
  }

  const signature = getHeaderSignature(req);
  // #region agent log
  fetch("http://127.0.0.1:7699/ingest/f912ed9f-67a4-46ed-bdb3-ccf989ccec9b",{method:"POST",headers:{"Content-Type":"application/json","X-Debug-Session-Id":"474b4b"},body:JSON.stringify({sessionId:"474b4b",runId:"sec-audit-1",hypothesisId:"H5",location:"app/api/webhooks/stripe/route.ts:POST",message:"Stripe webhook signature presence checked",data:{hasWebhookSecret:Boolean(webhookSecret),hasSignature:Boolean(signature)},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  }

  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    console.error("[stripe webhook] signature verification failed", error);
    return NextResponse.json({ error: "Invalid Stripe signature." }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const clerkUserId = pickClerkUserId(session);
        if (!clerkUserId) break;
        const subscriptionId =
          typeof session.subscription === "string" ? session.subscription : null;
        const customerId = typeof session.customer === "string" ? session.customer : null;

        let tier = resolveTierFromPriceId(session.metadata?.stripe_price_id);
        if (!tier && subscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
            expand: ["items.data.price"],
          });
          const firstPrice = subscription.items.data[0]?.price?.id ?? null;
          tier =
            resolveTierFromPriceId(firstPrice) ??
            (session.metadata?.plan_tier === "pro"
              ? "pro"
              : session.metadata?.plan_tier === "amateur"
                ? "amateur"
                : null);
        }
        if (!tier) break;

        await upsertUserSubscription(clerkUserId, tier, {
          customerId,
          subscriptionId,
        });
        break;
      }
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const clerkUserId = subscription.metadata?.clerk_user_id;
        if (!clerkUserId) break;
        await upsertUserSubscription(clerkUserId, "free", {
          customerId: typeof subscription.customer === "string" ? subscription.customer : null,
          subscriptionId: null,
        });
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.created": {
        const subscription = event.data.object as Stripe.Subscription;
        const clerkUserId = subscription.metadata?.clerk_user_id;
        if (!clerkUserId) break;
        const firstPriceId = subscription.items.data[0]?.price?.id ?? null;
        const tier = resolveTierFromPriceId(firstPriceId);
        if (!tier) break;
        await upsertUserSubscription(clerkUserId, tier, {
          customerId: typeof subscription.customer === "string" ? subscription.customer : null,
          subscriptionId: subscription.id,
        });
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error("[stripe webhook] handler failed", error);
    return NextResponse.json({ error: "Webhook handling failed." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
