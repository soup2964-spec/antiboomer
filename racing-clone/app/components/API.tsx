import Link from "next/link";
import { API_DOCS_URL, CONTACT_EMAIL } from "@/app/config/site";

export default function API() {
  return (
    <section className="bg-base-100" id="api">
      <div className="py-20 px-8 max-w-7xl mx-auto">
        <div className="bg-base-200/50 rounded-2xl p-8 md:p-12 border border-base-300">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-primary/10 px-3 py-1 rounded-full mb-4">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                <span className="text-sm font-medium text-primary">Developer API</span>
              </div>
              <h2 className="font-bold text-2xl lg:text-3xl mb-3">Build with Sponsorfi</h2>
              <p className="text-base-content/70 mb-4 max-w-xl">
                Integrate multi-platform posting into your apps and workflows, or{" "}
                <Link href="/mcp" className="text-primary hover:underline">use MCP</Link>{" "}
                to manage posts directly from AI assistants like Claude. Perfect for agencies, custom tools, and automation.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 text-sm text-base-content/70">
                <span className="font-semibold text-base-content">$5/month or $50/year</span>
                <span className="hidden sm:inline">·</span>
                <span>Requires active subscription</span>
              </div>
            </div>
            <div className="flex flex-col gap-3 w-full md:w-auto">
              {API_DOCS_URL ? (
                <Link href={API_DOCS_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-md">
                  View API Docs
                </Link>
              ) : (
                <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Sponsorfi — API access")}`} className="btn btn-primary btn-md">
                  Contact for API access
                </a>
              )}
              <Link href="/dashboard/api-keys" className="btn btn-outline btn-md">
                Get API Keys
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
