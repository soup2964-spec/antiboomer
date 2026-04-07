import type { SupabaseClient } from "@supabase/supabase-js";

/** Use before sending: skip recipients who opted out for this connection. */
export async function isRecipientSuppressed(
  supabase: SupabaseClient,
  connectionId: string,
  recipientEmail: string,
): Promise<boolean> {
  const email = recipientEmail.trim().toLowerCase();
  if (!email) return false;

  const { data, error } = await supabase
    .from("email_outreach_suppressions")
    .select("id")
    .eq("connection_id", connectionId)
    .eq("recipient_email", email)
    .maybeSingle();

  if (error) {
    console.error("[isRecipientSuppressed]", error.message);
    return false;
  }
  return data != null;
}
