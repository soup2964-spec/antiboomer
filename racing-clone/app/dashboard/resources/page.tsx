import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CircleHelp, ExternalLink, FileText } from "lucide-react";
import { DOCS_URL } from "@/app/config/site";

export const metadata: Metadata = {
  title: "Resources | Sponsorfi",
  description: "Guides, documentation, and help for Sponsorfi.",
};

function docsLinkProps() {
  const external = /^https?:\/\//i.test(DOCS_URL);
  if (external) {
    return { href: DOCS_URL, external: true as const };
  }
  return { href: DOCS_URL, external: false as const };
}

export default function DashboardResourcesPage() {
  const docs = docsLinkProps();

  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="w-full max-w-3xl flex flex-col gap-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">
            Resources
          </h1>
          <p className="text-sm text-base-content/60 mt-2 max-w-xl">
            Documentation, guides, and product help—all in one place.
          </p>
        </div>

        <ul className="flex flex-col gap-2">
          <li>
            <Link
              href="/growth-guide/content"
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
            {docs.external ? (
              <a
                href={docs.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-base-300 bg-base-100 px-4 py-3 shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/5"
              >
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-medium text-base-content flex items-center gap-1.5">
                    Docs
                    <ExternalLink className="size-3.5 opacity-50 shrink-0" aria-hidden />
                  </span>
                  <span className="text-xs text-base-content/55">Product documentation</span>
                </span>
              </a>
            ) : (
              <Link
                href={docs.href}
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
            )}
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
      </div>
    </div>
  );
}
