import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CircleHelp, FileText, Headphones, MessageSquare, Star } from "lucide-react";

export const metadata: Metadata = {
  title: "Automations | Sponsorfi",
  description: "Automations, AI tools, and help for Sponsorfi.",
};

export default function DashboardAutomationsPage() {
  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="w-full max-w-3xl flex flex-col gap-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">
            Automations
          </h1>
          <p className="text-sm text-base-content/60 mt-2 max-w-xl">
            Automations, AI assistants, and product help—all in one place.
          </p>
        </div>

        <section className="flex flex-col gap-3" aria-labelledby="automations-section-heading">
          <h2 id="automations-section-heading" className="text-lg font-semibold tracking-tight text-base-content">
            Automations
          </h2>
          <Link
            href="/dashboard/automations/ai-receptionist"
            className="flex items-center gap-3 rounded-xl border border-base-300 bg-base-100 px-4 py-3 shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/5 text-left w-full"
          >
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Headphones className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-medium text-base-content block">AI receptionist</span>
              <span className="text-xs text-base-content/55 mt-0.5 block leading-snug">
                Set up an AI receptionist for local businesses in exchange for sponsorship
              </span>
            </span>
          </Link>
          <Link
            href="/dashboard/automations/client-reactivator"
            className="flex items-center gap-3 rounded-xl border border-base-300 bg-base-100 px-4 py-3 shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/5 text-left w-full"
          >
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <MessageSquare className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-medium text-base-content block">Client reactivator</span>
              <span className="text-xs text-base-content/55 mt-0.5 block leading-snug">
                CSV leads, one message template, open SMS per contact on your phone — no backend storage
              </span>
            </span>
          </Link>
          <Link
            href="/dashboard/automations/google-review-replier"
            className="flex items-center gap-3 rounded-xl border border-base-300 bg-base-100 px-4 py-3 shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/5 text-left w-full"
          >
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Star className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-medium text-base-content block">Google review replier</span>
              <span className="text-xs text-base-content/55 mt-0.5 block leading-snug">
                Apps Script: Gmail → Gemini → Business Profile replies + Sheets log (runs in Google, not on Sponsorfi)
              </span>
            </span>
          </Link>
        </section>

        <section className="flex flex-col gap-2" aria-labelledby="guides-heading">
          <h2 id="guides-heading" className="text-lg font-semibold tracking-tight text-base-content">
            Guides &amp; help
          </h2>
          <ul className="flex flex-col gap-2">
            <li>
              <Link
                href="/dashboard/growth-guide"
                className="flex items-center gap-3 rounded-xl border border-base-300 bg-base-100 px-4 py-3 shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/5"
              >
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <BookOpen className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-medium text-base-content block">Growth guide</span>
                  <span className="text-xs text-base-content/55">Sponsorship and outreach ideas</span>
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/docs"
                className="flex items-center gap-3 rounded-xl border border-base-300 bg-base-100 px-4 py-3 shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/5"
              >
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-medium text-base-content block">Docs</span>
                  <span className="text-xs text-base-content/55">Product documentation</span>
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="/#faq"
                className="flex items-center gap-3 rounded-xl border border-base-300 bg-base-100 px-4 py-3 shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/5"
              >
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <CircleHelp className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-medium text-base-content block">FAQ</span>
                  <span className="text-xs text-base-content/55">Common questions on the marketing site</span>
                </span>
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
