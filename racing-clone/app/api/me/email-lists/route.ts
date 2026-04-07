import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { SavedEmailList } from "@/app/types/emailList";
import { getSupabaseAdmin } from "@/app/lib/supabase/admin";
import { isLeadRow, isSavedEmailList } from "@/app/lib/validators/emailList";

function rowToList(row: {
  id: string;
  name: string;
  leads: unknown;
  created_at: string;
}): SavedEmailList {
  const leads = Array.isArray(row.leads) ? row.leads.filter(isLeadRow) : [];
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    leads,
  };
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const { data, error } = await supabase
    .from("saved_email_lists")
    .select("id, name, leads, created_at")
    .eq("clerk_user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[email-lists GET]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  const lists = (data ?? []).map((row) =>
    rowToList({
      id: row.id,
      name: row.name,
      leads: row.leads,
      created_at: row.created_at,
    }),
  );

  return NextResponse.json({ lists });
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("list" in body)) {
    return NextResponse.json({ error: "Expected { list: SavedEmailList }" }, { status: 400 });
  }

  const list = (body as { list: unknown }).list;
  if (!isSavedEmailList(list)) {
    return NextResponse.json({ error: "Invalid list shape" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role" },
      { status: 503 },
    );
  }

  const { data: existing } = await supabase
    .from("saved_email_lists")
    .select("clerk_user_id")
    .eq("id", list.id)
    .maybeSingle();

  if (existing && existing.clerk_user_id !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await supabase.from("saved_email_lists").upsert(
    {
      id: list.id,
      clerk_user_id: userId,
      name: list.name.trim(),
      leads: list.leads,
      created_at: list.createdAt,
    },
    { onConflict: "id" },
  );

  if (error) {
    console.error("[email-lists POST]", error.message);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  return NextResponse.json({ list });
}
