/**
 * Public site / contact configuration (Sponsorfi).
 * Override in `.env.local` with NEXT_PUBLIC_* vars.
 */

import { resolvePublicSiteUrl } from "@/app/lib/publicSiteUrl";

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ||
  process.env.NEXT_PUBLIC_FEEDBACK_EMAIL?.trim() ||
  "hello@sponsorfi.io";

/** Canonical site URL (Open Graph, absolute links). */
export const SITE_URL = resolvePublicSiteUrl();

/** Public API reference (e.g. Swagger). Empty hides “View API Docs” on marketing. */
export const API_DOCS_URL = process.env.NEXT_PUBLIC_API_DOCS_URL?.trim() || "";

/** Optional marketing video for feature rows (webm/mp4 URL). Empty uses on-page placeholder. */
export const FEATURE_DEMO_VIDEO_URL =
  process.env.NEXT_PUBLIC_FEATURE_DEMO_VIDEO_URL?.trim() || "";

/** Footer “Affiliates” — omit link when unset */
export const AFFILIATES_URL = process.env.NEXT_PUBLIC_AFFILIATES_URL?.trim() || "";

/** Footer “Agent Skill” repo — omit when unset */
export const AGENT_SKILL_REPO_URL =
  process.env.NEXT_PUBLIC_AGENT_SKILL_REPO_URL?.trim() || "";

/** Product Hunt page or generic PH home */
export const PRODUCT_HUNT_URL =
  process.env.NEXT_PUBLIC_PRODUCT_HUNT_URL?.trim() ||
  "https://www.producthunt.com";

/** In-app help / docs link (sidebar + footer). Default: home FAQ section */
export const DOCS_URL =
  process.env.NEXT_PUBLIC_DOCS_URL?.trim() || "/#faq";

/** X profile URL for “Stay updated”. Leave unset to hide that nav item. */
export const SOCIAL_X_URL = process.env.NEXT_PUBLIC_SOCIAL_X_URL?.trim() || "";

export function feedbackMailtoHref(): string {
  const subject = encodeURIComponent("Sponsorfi — feedback");
  return `mailto:${CONTACT_EMAIL}?subject=${subject}`;
}

export function supportMailtoHref(): string {
  const subject = encodeURIComponent("Sponsorfi — support");
  return `mailto:${CONTACT_EMAIL}?subject=${subject}`;
}
