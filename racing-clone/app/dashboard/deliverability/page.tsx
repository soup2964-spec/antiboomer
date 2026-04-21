import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { MAX_OUTREACH_SENDS_PER_DAY } from "@/app/lib/outreach/sendQuota";
import { warmupSchedulePreview } from "@/app/lib/outreach/warmupSchedule";
import { WarmupPeerClient } from "@/app/dashboard/deliverability/WarmupPeerClient";

export const metadata: Metadata = {
  title: "Deliverability & sender warmup",
};

const schedule = warmupSchedulePreview();

export default function DeliverabilityPage() {
  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="w-full max-w-2xl flex flex-col gap-6">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck className="size-6" aria-hidden />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">
              Deliverability &amp; sender warmup
            </h1>
            <p className="text-sm text-base-content/60 mt-1 max-w-xl">
              Cold email deliverability depends on your domain reputation, message quality, and how fast you ramp
              volume. Sponsorfi helps with a conservative in-app ramp and human-like send spacing — not a
              replacement for full peer-network warmup services.
            </p>
          </div>
        </div>

        <section className="rounded-xl border border-base-300 bg-base-100 px-4 py-4 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-base-content">What Sponsorfi does in-app</h2>
          <ul className="list-disc pl-5 text-sm text-base-content/75 space-y-2">
            <li>
              <strong className="font-medium text-base-content">Sender warmup (per mailbox)</strong> — When enabled
              for a connected address, we cap how many emails that mailbox can send per UTC day on a rising schedule
              (see table below), on top of the global {MAX_OUTREACH_SENDS_PER_DAY}/day account limit. New connections
              start with warmup on by default.
            </li>
            <li>
              <strong className="font-medium text-base-content">Slower, varied gaps while warming</strong> — Extra
              delay between sends from a warming mailbox so traffic looks less automated (configurable via{" "}
              <code className="text-xs bg-base-200 px-1 rounded">OUTREACH_WARMUP_JITTER_MS_*</code>).
            </li>
            <li>
              <strong className="font-medium text-base-content">Verified recipients &amp; suppressions</strong> — Only
              verified-safe leads and honor unsubscribes (existing product behavior).
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-base-300 bg-base-100 px-4 py-4 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-base-content">Warmup schedule (UTC days from start)</h2>
          <p className="text-xs text-base-content/55">
            Day 1 is the first UTC day after warmup starts. Caps apply to each connected mailbox with warmup enabled.
          </p>
          <div className="overflow-x-auto rounded-lg border border-base-300">
            <table className="table table-sm table-zebra w-full text-xs">
              <thead>
                <tr>
                  <th className="text-left">Day</th>
                  <th className="text-left">Max sends from this sender</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((cap, i) => (
                  <tr key={i}>
                    <td className="font-mono">{i + 1}</td>
                    <td>{cap}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-primary/25 bg-primary/5 px-4 py-4 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-base-content">Peer pool warmup (opens, replies, spam rescue)</h2>
          <p className="text-sm text-base-content/75">
            With a dedicated <strong className="font-medium text-base-content">partner mailbox</strong> configured on
            the server, turning this on starts automated &ldquo;conversations&rdquo;: your mailbox sends occasional
            handshakes to the pool; the job opens mail, stars it (IMAP <code className="text-xs bg-base-200 px-1 rounded">\Flagged</code>
            ), replies once per message, and moves your mail out of the partner&apos;s spam folder when needed. This
            complements — but does not replace — good DNS (SPF/DKIM/DMARC) and the volume ramp above.
          </p>
          <WarmupPeerClient />
        </section>

        <section className="rounded-xl border border-base-300 bg-base-100 px-4 py-4 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-base-content">Domain authentication (SPF, DKIM, DMARC)</h2>
          <p className="text-sm text-base-content/75">
            Publish correct DNS records for the domain you send from. Your email host&apos;s documentation usually has
            step-by-step DNS for SPF, DKIM, and DMARC. Without them, inbox placement suffers regardless of warmup.
          </p>
        </section>

        <p className="text-sm">
          <Link href="/dashboard/connections" className="link link-primary">
            Connected Emails
          </Link>{" "}
          — toggle sender warmup per mailbox.
        </p>
      </div>
    </div>
  );
}
