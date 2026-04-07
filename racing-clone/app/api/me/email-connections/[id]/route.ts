import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { rowToConnectedAccount, type EmailConnectionRowPublic } from "@/app/lib/emailConnections/row";
import { selectPublicEmailConnectionColumns } from "@/app/lib/emailConnections/dbColumns";
import { connectedAccountToWire } from "@/app/lib/emailConnections/publicWire";

type RouteContext = { params: Promise<{ id: string }> };

const MAX_PHYSICAL_ADDRESS_LEN = 1000;

export async function PATCH(request: Request, context: RouteContext) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const raw = (body as Record<string, unknown>).physicalAddress;
  let physicalAddress: string | null;
  if (raw === null || raw === undefined) {
    physicalAddress = null;
  } else if (typeof raw === "string") {
    const t = raw.trim();
    physicalAddress = t.length === 0 ? null : t;
    if (physicalAddress && physicalAddress.length > MAX_PHYSICAL_ADDRESS_LEN) {
      return NextResponse.json(
        { error: `Postal address must be at most ${MAX_PHYSICAL_ADDRESS_LEN} characters` },
        { status: 400 },
      );
    }
  } else {
    return NextResponse.json({ error: "physicalAddress must be a string or null" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const { data, error } = await supabase
    .from("email_connections")
    .update({ physical_address: physicalAddress, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("clerk_user_id", userId)
    .select(selectPublicEmailConnectionColumns())
    .maybeSingle();

  if (error) {
    if (error.message?.includes("column") && error.message?.includes("physical_address")) {
      return NextResponse.json(
        {
          error:
            "Database column physical_address is missing. Run supabase/migrations/006_email_compliance_address_and_suppressions.sql.",
        },
        { status: 503 },
      );
    }
    console.error("[email-connections PATCH]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const row = data as unknown as EmailConnectionRowPublic;
  const account = rowToConnectedAccount(row);
  return NextResponse.json({
    connection: connectedAccountToWire(account),
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const { data, error } = await supabase
    .from("email_connections")
    .delete()
    .eq("id", id)
    .eq("clerk_user_id", userId)
    .select("id");

  if (error) {
    console.error("[email-connections DELETE]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  if (!data?.length) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
