import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CircleHelp, FileText, Headphones } from "lucide-react";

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

        <section className="flex flex-col gap-3" aria-labelledby="ai-receptionist-heading">
          <h2 id="ai-receptionist-heading" className="text-lg font-semibold tracking-tight text-base-content">
            AI receptionist
          </h2>
          <div className="rounded-xl border border-base-300 bg-base-100 px-4 py-4 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Headphones className="size-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-sm text-base-content/80 leading-relaxed">
                  Configure how AI answers inbound messages, routes sponsor interest, and keeps your inbox organized—without
                  losing the personal touch racers expect.
                </p>
              </div>
            </div>
          </div>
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
