"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, List, Mail, Megaphone, PenLine, Zap } from "lucide-react";
import { useCampaignOutreach } from "@/app/contexts/CampaignOutreachContext";
import { useConnectedEmails } from "@/app/contexts/ConnectedEmailsContext";
import { useSavedEmailLists } from "@/app/contexts/SavedEmailListsContext";
import { countVerifiedSafeLeads } from "@/app/lib/emailList/campaignVerifiedLeads";
import {
  isOutreachCampaignActive,
  isOutreachCampaignDraft,
} from "@/app/lib/campaignOutreach/campaignActivity";
import { MAX_OUTREACH_SENDS_PER_DAY } from "@/app/lib/outreach/sendQuota";

export default function ActiveCampaignsDashboard() {
  const { lists, ready: listsReady } = useSavedEmailLists();
  const { accounts } = useConnectedEmails();
  const { campaigns, ready: campaignReady } = useCampaignOutreach();

  const [quota, setQuota] = useState<{ sentToday: number; remainingToday: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const r = await fetch("/api/me/outreach-send-quota");
        if (r.ok) {
          const j = await r.json();
          if (!cancelled && typeof j.sentToday === "number") {
            setQuota({ sentToday: j.sentToday, remainingToday: j.remainingToday });
          }
        }
      } catch { /* ignore */ }
    })();
    return () => { cancelled = true; };
  }, []);

  if (!listsReady || !campaignReady) {
    return (
      <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
        <div className="max-w-3xl animate-pulse space-y-4">
          <div className="h-9 w-64 rounded-lg bg-base-300/60" />
          <div className="h-24 rounded-xl bg-base-300/40" />
        </div>
      </div>
    );
  }

  const activeCampaigns = campaigns.filter((c) =>
    isOutreachCampaignActive(c.payload, lists, accounts),
  );
  const draftCampaigns = campaigns.filter((c) =>
    isOutreachCampaignDraft(c.payload, lists, accounts),
  );

  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="max-w-3xl flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">
            Active campaigns
          </h1>
          <p className="text-sm text-base-content/60 max-w-xl">
            All campaigns with a sender and at least one list are shown here. You share a
            limit of {MAX_OUTREACH_SENDS_PER_DAY} emails per day across all campaigns combined.
          </p>
        </div>

        <section className="rounded-xl border border-base-300 bg-base-100 shadow-sm overflow-hidden">
          <div className="border-b border-base-300 bg-base-200/40 px-4 py-3 flex items-center gap-2">
            <Zap className="size-4 text-primary shrink-0" aria-hidden />
            <h2 className="font-semibold text-base text-base-content">Daily send quota</h2>
          </div>
          <div className="p-4">
            {quota ? (
              <div className="flex items-baseline gap-4 flex-wrap">
                <p className="text-2xl font-bold text-base-content">
                  {quota.remainingToday}
                  <span className="text-sm font-normal text-base-content/55">
                    /{MAX_OUTREACH_SENDS_PER_DAY} remaining today
                  </span>
                </p>
                <p className="text-sm text-base-content/55">
                  {quota.sentToday} sent today (UTC) across all campaigns
                </p>
              </div>
            ) : (
              <p className="text-sm text-base-content/50">Loading quota&hellip;</p>
            )}
          </div>
        </section>

        {activeCampaigns.length > 0
          ? activeCampaigns.map((c) => {
              const incLists = lists.filter((l) => c.payload.includedListIds.includes(l.id));
              const totalVerified = incLists.reduce((n, l) => n + countVerifiedSafeLeads(l.leads), 0);
              const sender = accounts.find((a) => a.id === c.payload.senderAccountId) ?? null;
              return (
                <section
                  key={c.id}
                  className="rounded-xl border border-success/30 bg-success/5 shadow-sm overflow-hidden"
                >
                  <div className="border-b border-success/20 bg-base-100/80 px-4 py-3 flex flex-wrap items-center gap-2 justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <Megaphone className="size-5 text-success shrink-0" aria-hidden />
                      <div className="min-w-0">
                        <h2 className="font-semibold text-base text-base-content truncate">
                          {c.name}
                        </h2>
                        <p className="text-xs text-base-content/55 mt-0.5 flex items-center gap-1">
                          <CheckCircle2 className="size-3.5 text-success shrink-0" aria-hidden />
                          Active
                        </p>
                      </div>
                    </div>
                    <Link href="/dashboard/bulk-tools" className="btn btn-sm btn-primary gap-1.5 shrink-0">
                      Manage
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                  <div className="p-4 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg border border-base-200 bg-base-100/90 p-3">
                      <div className="flex items-center gap-2 text-xs font-medium text-base-content/60 uppercase tracking-wide">
                        <List className="size-3.5" aria-hidden />
                        Lists
                      </div>
                      <p className="mt-1 text-lg font-semibold text-base-content">
                        {incLists.length} list{incLists.length === 1 ? "" : "s"}
                      </p>
                      <p className="text-sm text-base-content/65">
                        {totalVerified} verified contact{totalVerified === 1 ? "" : "s"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-base-200 bg-base-100/90 p-3">
                      <div className="flex items-center gap-2 text-xs font-medium text-base-content/60 uppercase tracking-wide">
                        <Mail className="size-3.5" aria-hidden />
                        Sending from
                      </div>
                      <p className="mt-1 text-sm font-medium text-base-content truncate" title={sender?.email}>
                        {sender?.email ?? "\u2014"}
                      </p>
                    </div>
                    <div className="sm:col-span-2 rounded-lg border border-base-200 bg-base-100/90 p-3">
                      <div className="flex items-center gap-2 text-xs font-medium text-base-content/60 uppercase tracking-wide">
                        <PenLine className="size-3.5" aria-hidden />
                        Subject line
                      </div>
                      <p className="mt-1 text-sm text-base-content line-clamp-2">
                        {c.payload.templateSubject || "\u2014"}
                      </p>
                    </div>
                  </div>
                </section>
              );
            })
          : null}

        {draftCampaigns.length > 0
          ? draftCampaigns.map((c) => (
              <section
                key={c.id}
                className="rounded-xl border border-warning/35 bg-warning/5 shadow-sm overflow-hidden"
              >
                <div className="border-b border-warning/25 bg-base-100/80 px-4 py-3">
                  <h2 className="font-semibold text-base text-base-content truncate">{c.name}</h2>
                  <p className="text-xs text-base-content/55 mt-0.5">
                    Setup in progress &mdash; needs a sender or lists to become active.
                  </p>
                </div>
                <div className="px-4 py-3">
                  <Link href="/dashboard/bulk-tools" className="btn btn-sm btn-outline gap-1.5">
                    Continue setup
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </section>
            ))
          : null}

        {activeCampaigns.length === 0 && draftCampaigns.length === 0 ? (
          <div className="rounded-xl border border-dashed border-base-300 bg-base-100/60 px-6 py-10 text-center" role="status">
            <Megaphone className="size-10 mx-auto text-base-content/30 mb-3" aria-hidden />
            <p className="font-medium text-base-content">No active campaigns yet</p>
            <p className="text-sm text-base-content/60 max-w-md mx-auto mt-2">
              Go to Campaigns to create one, pick saved lists and a sender inbox.
            </p>
            <Link href="/dashboard/bulk-tools" className="btn btn-primary btn-sm mt-5 gap-1.5">
              Go to Campaigns
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
