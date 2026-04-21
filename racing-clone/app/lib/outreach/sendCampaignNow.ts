import type { SupabaseClient } from "@supabase/supabase-js";
import {
  type CampaignOutreachState,
  type CampaignEmailAttachment,
} from "@/app/types/campaignOutreach";
import type { LeadRow } from "@/app/types/emailList";
import { normalizeCampaignPayload } from "@/app/lib/validators/campaignOutreach";
import { createSmtpTransportFromSecrets } from "@/app/lib/emailConnections/sendFromConnection";
import { isRecipientSuppressed } from "@/app/lib/emailConnections/isSuppressed";
import { assembleOutreachEmailBodies } from "@/app/lib/emailConnections/assembleOutreachEmail";
import { mergeOutreachCampaignForLead } from "@/app/lib/campaignOutreach/mergeTemplate";
import { filterVerifiedSafeLeads } from "@/app/lib/emailList/campaignVerifiedLeads";
import {
  getOutreachQuotaForUser,
  tryIncrementOutreachSends,
} from "@/app/lib/outreach/quotaDb";
import { MAX_OUTREACH_SENDS_PER_DAY } from "@/app/lib/outreach/sendQuota";
import { delayBeforeOutreachSend } from "@/app/lib/outreach/outreachSendJitter";
import { emailHasSubscriptionFullAccess } from "@/app/lib/subscriptionFullAccess";

type CampaignRow = {
  id: string;
  clerk_user_id: string;
  payload: unknown;
};

type SavedListRow = {
  id: string;
  leads: unknown;
};

type EmailConnectionSecretRow = {
  id: string;
  clerk_user_id: string;
  email: string;
  smtp_host: string;
  smtp_port: number;
  smtp_secure: boolean;
  password_ciphertext: string;
  physical_address: string | null;
};

type SendCampaignSuccess = {
  ok: true;
  campaignId: string;
  sender: string;
  attemptedCap: number;
  candidates: number;
  sent: number;
  skippedSuppressed: number;
  skippedNoEmail: number;
  failed: number;
  failures: Array<{ email: string; reason: string }>;
  quota: Awaited<ReturnType<typeof getOutreachQuotaForUser>>;
};

type SendCampaignFailure = {
  ok: false;
  status: number;
  error: string;
  quota?: Awaited<ReturnType<typeof getOutreachQuotaForUser>>;
};

export type SendCampaignNowResult = SendCampaignSuccess | SendCampaignFailure;

function isLeadArray(value: unknown): value is LeadRow[] {
  return Array.isArray(value);
}

function normalizeAttachmentForAssemble(
  attachment: CampaignEmailAttachment | null,
): Array<{ filename: string; mimeType: string; dataBase64: string }> {
  if (!attachment) return [];
  return [
    {
      filename: attachment.filename,
      mimeType: attachment.mimeType,
      dataBase64: attachment.dataBase64,
    },
  ];
}

export async function sendCampaignNow(params: {
  supabase: SupabaseClient;
  clerkUserId: string;
  campaignId: string;
  limit?: number;
  senderDisplayName?: string;
  /** Clerk primary email — used so the owner account can send without a stored postal address. */
  clerkPrimaryEmail?: string | null;
}): Promise<SendCampaignNowResult> {
  const { supabase, clerkUserId, campaignId } = params;
  const ownerOmitPostal = emailHasSubscriptionFullAccess(params.clerkPrimaryEmail ?? undefined);
  const requestedLimit =
    typeof params.limit === "number" && Number.isFinite(params.limit)
      ? Math.max(1, Math.min(200, Math.trunc(params.limit)))
      : 30;
  const senderDisplayName = params.senderDisplayName?.trim() || "there";

  const { data: campaign, error: campaignErr } = await supabase
    .from("user_outreach_campaigns")
    .select("id, clerk_user_id, payload")
    .eq("id", campaignId)
    .maybeSingle<CampaignRow>();
  if (campaignErr) {
    return { ok: false, status: 500, error: "Database error" };
  }
  if (!campaign || campaign.clerk_user_id !== clerkUserId) {
    return { ok: false, status: 404, error: "Campaign not found" };
  }

  const payload: CampaignOutreachState = normalizeCampaignPayload(campaign.payload);
  if (!payload.senderAccountId) {
    return { ok: false, status: 400, error: "Campaign has no sender account selected." };
  }
  if (payload.includedListIds.length === 0) {
    return { ok: false, status: 400, error: "Campaign has no included lists." };
  }

  const { data: connection, error: connErr } = await supabase
    .from("email_connections")
    .select(
      "id, clerk_user_id, email, smtp_host, smtp_port, smtp_secure, password_ciphertext, physical_address",
    )
    .eq("id", payload.senderAccountId)
    .maybeSingle<EmailConnectionSecretRow>();
  if (connErr) {
    return { ok: false, status: 500, error: "Database error" };
  }
  if (!connection || connection.clerk_user_id !== clerkUserId) {
    return { ok: false, status: 400, error: "Selected sender account was not found." };
  }
  if (!ownerOmitPostal && !connection.physical_address?.trim()) {
    return {
      ok: false,
      status: 400,
      error: "Sender is missing a postal address. Add one in Connected Emails before sending.",
    };
  }

  const uniqueListIds = [...new Set(payload.includedListIds)];
  const { data: listRows, error: listErr } = await supabase
    .from("saved_email_lists")
    .select("id, leads")
    .eq("clerk_user_id", clerkUserId)
    .in("id", uniqueListIds);
  if (listErr) {
    return { ok: false, status: 500, error: "Database error" };
  }

  const byListId = new Map<string, LeadRow[]>();
  for (const row of (listRows ?? []) as SavedListRow[]) {
    byListId.set(row.id, isLeadArray(row.leads) ? row.leads : []);
  }

  const dedup = new Map<string, LeadRow>();
  for (const listId of uniqueListIds) {
    const safe = filterVerifiedSafeLeads(byListId.get(listId) ?? []);
    for (const lead of safe) {
      const email = lead.email.trim().toLowerCase();
      if (!email) continue;
      if (!dedup.has(email)) dedup.set(email, lead);
    }
  }
  const candidates = [...dedup.values()];
  if (candidates.length === 0) {
    return {
      ok: false,
      status: 400,
      error: "No verified-safe recipients were found in the selected lists. Run verification first.",
    };
  }
  const quota = await getOutreachQuotaForUser(supabase, clerkUserId).catch(() => null);
  if (!quota) return { ok: false, status: 500, error: "Could not read daily send quota." };

  const sentRecipientEmails = new Set(
    payload.sentRecipientEmails.map((e) => e.trim().toLowerCase()).filter(Boolean),
  );
  const suppressedRecipientEmails = new Set(
    (payload.suppressedRecipientEmails ?? []).map((e) => e.trim().toLowerCase()).filter(Boolean),
  );
  const initialSuppressedSize = suppressedRecipientEmails.size;
  const unsentCandidates = candidates.filter((lead) => {
    const email = lead.email.trim().toLowerCase();
    return (
      Boolean(email) &&
      !sentRecipientEmails.has(email) &&
      !suppressedRecipientEmails.has(email)
    );
  });
  if (unsentCandidates.length === 0) {
    return {
      ok: true,
      campaignId,
      sender: connection.email,
      attemptedCap: 0,
      candidates: candidates.length,
      sent: 0,
      skippedSuppressed: 0,
      skippedNoEmail: 0,
      failed: 0,
      failures: [],
      quota,
    };
  }
  if (quota.remainingToday <= 0) {
    return {
      ok: false,
      status: 429,
      error: `Daily send cap reached (${MAX_OUTREACH_SENDS_PER_DAY}). Try again tomorrow (UTC).`,
      quota,
    };
  }

  const maxForThisRun = Math.min(requestedLimit, quota.remainingToday, unsentCandidates.length);
  const transport = createSmtpTransportFromSecrets(connection.email, connection.password_ciphertext, {
    host: connection.smtp_host,
    port: connection.smtp_port,
    secure: connection.smtp_secure,
  });

  let sent = 0;
  let reserved = 0;
  let skippedSuppressed = 0;
  let skippedNoEmail = 0;
  const failures: Array<{ email: string; reason: string }> = [];
  const attachments = normalizeAttachmentForAssemble(payload.templateAttachment);

  const buildProgressPayload = (): CampaignOutreachState => ({
    ...payload,
    sentRecipientEmails: [...sentRecipientEmails],
    suppressedRecipientEmails: [...suppressedRecipientEmails],
  });

  for (const lead of unsentCandidates) {
    if (sent >= maxForThisRun) break;
    const recipientEmail = lead.email.trim().toLowerCase();
    if (!recipientEmail) {
      skippedNoEmail += 1;
      continue;
    }

    const suppressed = await isRecipientSuppressed(supabase, connection.id, recipientEmail);
    if (suppressed) {
      skippedSuppressed += 1;
      suppressedRecipientEmails.add(recipientEmail);
      continue;
    }

    const reserve = await tryIncrementOutreachSends(supabase, clerkUserId, 1).catch(() => null);
    if (!reserve) {
      failures.push({ email: recipientEmail, reason: "quota_update_failed" });
      break;
    }
    if (!reserve.ok) break;
    reserved += 1;

    try {
      const merged = mergeOutreachCampaignForLead({
        templateSubject: payload.templateSubject,
        templateBody: payload.templateBody,
        lead: {
          company: lead.company?.trim() || "Their company",
          name: lead.name,
        },
        senderDisplayName,
        racingSeason: payload.racingSeason,
      });

      const storedAddr = connection.physical_address?.trim() ?? "";
      const assembled = assembleOutreachEmailBodies({
        templateBodyPlain: merged.body,
        physicalAddress: storedAddr,
        omitPostalAddress: ownerOmitPostal && !storedAddr,
        connectionId: connection.id,
        recipientEmail,
        fromEmail: connection.email,
        templateAttachments: attachments,
      });

      await delayBeforeOutreachSend();

      await transport.sendMail({
        from: connection.email,
        to: recipientEmail,
        subject: merged.subject,
        text: assembled.text,
        html: assembled.html,
        attachments: assembled.attachments,
      });
      sent += 1;
      sentRecipientEmails.add(recipientEmail);
      // Persist immediately so a parallel cron or retry cannot send to the same recipient again
      // if the process dies before the batch update at the end of this function.
      const { error: incrementalErr } = await supabase
        .from("user_outreach_campaigns")
        .update({
          payload: buildProgressPayload(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", campaignId)
        .eq("clerk_user_id", clerkUserId);
      if (incrementalErr) {
        console.error("[sendCampaignNow] incremental persist failed", incrementalErr.message);
      }
    } catch (e) {
      failures.push({
        email: recipientEmail,
        reason: e instanceof Error ? e.message : "send_failed",
      });
    }
  }

  try {
    await transport.close();
  } catch {
    /* noop */
  }

  const quotaRefund = reserved - sent;
  const progressChanged =
    sent > 0 || suppressedRecipientEmails.size > initialSuppressedSize;
  if (progressChanged) {
    const nextPayload = buildProgressPayload();
    const { error: persistProgressErr } = await supabase
      .from("user_outreach_campaigns")
      .update({
        payload: nextPayload,
        updated_at: new Date().toISOString(),
      })
      .eq("id", campaignId)
      .eq("clerk_user_id", clerkUserId);
    if (persistProgressErr) {
      console.error("[sendCampaignNow] persist campaign progress failed", persistProgressErr.message);
    }
  }
  if (quotaRefund > 0) {
    const qNow = await getOutreachQuotaForUser(supabase, clerkUserId).catch(() => null);
    if (qNow && qNow.sentToday >= quotaRefund) {
      const { error: refundErr } = await supabase.from("user_outreach_daily_sends").upsert(
        {
          clerk_user_id: clerkUserId,
          send_date: qNow.sendDateUtc,
          sent_count: qNow.sentToday - quotaRefund,
        },
        { onConflict: "clerk_user_id,send_date" },
      );
      if (refundErr) {
        console.error("[sendCampaignNow] quota refund failed", refundErr.message);
      }
    }
  }

  const refreshedQuota = await getOutreachQuotaForUser(supabase, clerkUserId).catch(() => quota);
  return {
    ok: true,
    campaignId,
    sender: connection.email,
    attemptedCap: maxForThisRun,
    candidates: candidates.length,
    sent,
    skippedSuppressed,
    skippedNoEmail,
    failed: failures.length,
    failures,
    quota: refreshedQuota,
  };
}
