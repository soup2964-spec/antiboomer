import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Google review replier | Sponsorfi",
  description:
    "Google Apps Script automation: Gmail → Gemini → Google Business Profile replies, with a Sheets log.",
};

const SCRIPT_URL = "/automations/google-review-replier/GoogleReviewReplier.gs";
const MANIFEST_URL = "/automations/google-review-replier/appsscript.json";

export default function GoogleReviewReplierPage() {
  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="w-full max-w-3xl flex flex-col gap-8">
        <Link
          href="/dashboard/automations"
          className="btn btn-ghost btn-sm w-fit gap-1.5 -ml-2 text-base-content/70"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to Automations
        </Link>

        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">
            Google review replier
          </h1>
          <p className="text-sm text-base-content/60 mt-2 max-w-xl">
            A <strong className="text-base-content font-medium">Google Apps Script</strong> package that runs in your
            Google account: it scans Gmail for Business Profile review emails, extracts IDs from the reply link, asks{" "}
            <strong className="text-base-content font-medium">Gemini</strong> for a reply, and publishes via the{" "}
            <strong className="text-base-content font-medium">Business Profile API</strong>. Sponsorfi does not host
            your keys or inbox — everything executes in Apps Script + Sheets.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 flex-wrap">
          <a href={SCRIPT_URL} download className="btn btn-primary rounded-xl">
            Download GoogleReviewReplier.gs
          </a>
          <a href={MANIFEST_URL} download className="btn btn-outline border-base-300 rounded-xl">
            Download appsscript.json
          </a>
        </div>

        <section className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6 shadow-sm space-y-4 text-sm text-base-content/80 leading-relaxed">
          <h2 className="text-lg font-semibold text-base-content border-b border-base-300 pb-2">What it does</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-base-content">Gmail:</strong> runs a configurable search for review notification
              emails (tune <code className="text-xs bg-base-200 px-1 rounded">REVIEW_QUERY</code> in the script).
            </li>
            <li>
              <strong className="text-base-content">ID scraper:</strong> finds the Business Profile reply URL and
              extracts <code className="text-xs bg-base-200 px-1 rounded">locationId</code> and{" "}
              <code className="text-xs bg-base-200 px-1 rounded">reviewId</code> (regex may need adjustment for your
              locale&apos;s email HTML).
            </li>
            <li>
              <strong className="text-base-content">Brain:</strong> sends the review snippet to the Gemini API (
              <code className="text-xs bg-base-200 px-1 rounded">GEMINI_MODEL</code> defaults to{" "}
              <code className="text-xs bg-base-200 px-1 rounded">gemini-2.0-flash</code>; switch to Gemini 3 Flash when your
              key supports it).
            </li>
            <li>
              <strong className="text-base-content">Safety:</strong> ratings <strong>4–5</strong> → auto-post reply via{" "}
              <code className="text-xs bg-base-200 px-1 rounded">PUT .../reviews/.../reply</code>. Ratings{" "}
              <strong>1–3</strong> → <strong>no</strong> auto-post; creates a <strong>Gmail draft</strong> to the owner
              with the suggested text for manual review.
            </li>
            <li>
              <strong className="text-base-content">Log sheet:</strong> <code className="text-xs bg-base-200 px-1 rounded">Log</code>{" "}
              tab with columns <strong>Date</strong>, <strong>Customer Name</strong>, <strong>Star Rating</strong>,{" "}
              <strong>Status</strong> (Posted / Draft / Error), <strong>Notes</strong>.
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6 shadow-sm space-y-4 text-sm text-base-content/80 leading-relaxed">
          <h2 className="text-lg font-semibold text-base-content border-b border-base-300 pb-2">Setup checklist</h2>
          <ol className="list-decimal pl-5 space-y-3">
            <li>
              Create a new Google Sheet (or use an existing one). In{" "}
              <strong className="text-base-content">Extensions → Apps Script</strong>, paste{" "}
              <code className="text-xs bg-base-200 px-1 rounded">GoogleReviewReplier.gs</code> and add{" "}
              <code className="text-xs bg-base-200 px-1 rounded">appsscript.json</code> via the project settings (manifest).
            </li>
            <li>
              In{" "}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="link link-primary"
              >
                Google AI Studio
              </a>
              , create an API key for Gemini. In Apps Script: <strong>Project Settings → Script properties</strong>, add{" "}
              <code className="text-xs bg-base-200 px-1 rounded">GEMINI_API_KEY</code>.
            </li>
            <li>
              In{" "}
              <a
                href="https://console.cloud.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="link link-primary"
              >
                Google Cloud Console
              </a>
              , enable <strong>Google Business Profile API</strong> (and link the GCP project if required). Use{" "}
              <strong>OAuth consent</strong> for a Desktop/Internal app and add scope{" "}
              <code className="text-xs bg-base-200 px-1 rounded break-all">
                https://www.googleapis.com/auth/business.manage
              </code>
              . The script uses <code className="text-xs bg-base-200 px-1 rounded">ScriptApp.getOAuthToken()</code> — you
              must run an authorized function once so Apps Script can access GBP.
            </li>
            <li>
              Set <code className="text-xs bg-base-200 px-1 rounded">GBP_ACCOUNT_ID</code> (numeric account ID for your
              Business Profile) and <code className="text-xs bg-base-200 px-1 rounded">OWNER_EMAIL</code> (receives draft
              replies for low-star reviews). Optional: <code className="text-xs bg-base-200 px-1 rounded">SPREADSHEET_ID</code>{" "}
              if the script isn&apos;t bound to the Sheet.
            </li>
            <li>
              Run <strong>Review Replier → Run setup (Log sheet)</strong> from the Sheet menu, then{" "}
              <strong>Process new review emails</strong> after authorizing. Set a{" "}
              <strong className="text-base-content">time-driven trigger</strong> (e.g. hourly) on{" "}
              <code className="text-xs bg-base-200 px-1 rounded">processReviewEmails</code> if you want automation.
            </li>
          </ol>
          <p className="text-xs text-base-content/55 pt-2">
            Service accounts can work for server-to-server GBP access but Gmail still needs a user mailbox — the
            provided script is optimized for <strong>end-user OAuth</strong> in Apps Script. Adjust endpoints if Google
            changes email HTML or API versions.
          </p>
        </section>
      </div>
    </div>
  );
}
