import { NextResponse } from "next/server";

/**
 * Placeholder until Stripe is added (`npm install stripe` + env vars).
 * Subscription tier for signed-in users is still read from Supabase via GET /api/me/subscription.
 */
export async function POST() {
  return NextResponse.json(
    { error: "Stripe webhooks not configured" },
    { status: 503 },
  );
}
