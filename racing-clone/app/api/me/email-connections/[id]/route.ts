import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { rowToConnectedAccount, type EmailConnectionRowPublic } from "@/app/lib/emailConnections/row";
import {
  isMissingPhysicalAddressColumnError,
  isMissingWarmupColumnError,
  selectPublicEmailConnectionColumns,
  selectPublicEmailConnectionColumnsBase,
  selectPublicEmailConnectionColumnsPhysicalOnly,
} from "@/app/lib/emailConnections/dbColumns";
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

  const b = body as Record<string, unknown>;
  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if ("physicalAddress" in b) {
    const raw = b.physicalAddress;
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
    updatePayload.physical_address = physicalAddress;
  }

  if ("warmupEnabled" in b) {
    const w = b.warmupEnabled;
    if (typeof w !== "boolean") {
      return NextResponse.json({ error: "warmupEnabled must be a boolean" }, { status: 400 });
    }
    updatePayload.warmup_enabled = w;
    updatePayload.warmup_started_at = w ? new Date().toISOString() : null;
  }

  if (Object.keys(updatePayload).length <= 1) {
    return NextResponse.json(
      { error: "Provide physicalAddress and/or warmupEnabled" },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  let { data, error } = await supabase
    .from("email_connections")
    .update(updatePayload)
    .eq("id", id)
    .eq("clerk_user_id", userId)
    .select(selectPublicEmailConnectionColumns())
    .maybeSingle();

  if (error && isMissingWarmupColumnError(error)) {
    const rest = { ...updatePayload };
    delete rest.warmup_enabled;
    delete rest.warmup_started_at;
    const restKeys = Object.keys(rest).filter((k) => k !== "updated_at");
    if (restKeys.length === 0) {
      return NextResponse.json(
        {
          error:
            "Sender warmup requires database migration. Run supabase/migrations/009_sender_warmup.sql in Supabase.",
        },
        { status: 503 },
      );
    }
    ({ data, error } = await supabase
      .from("email_connections")
      .update(rest)
      .eq("id", id)
      .eq("clerk_user_id", userId)
      .select(selectPublicEmailConnectionColumnsPhysicalOnly())
      .maybeSingle());
  }

  if (error && isMissingPhysicalAddressColumnError(error)) {
    const rest = { ...updatePayload };
    delete rest.physical_address;
    ({ data, error } = await supabase
      .from("email_connections")
      .update(rest)
      .eq("id", id)
      .eq("clerk_user_id", userId)
      .select(selectPublicEmailConnectionColumnsBase())
      .maybeSingle());
  }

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
