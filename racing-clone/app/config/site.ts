/**
 * Public site / contact configuration (Sponsorfi).
 * Override in `.env.local` with NEXT_PUBLIC_* vars.
 */

import { resolvePublicSiteUrl } from "@/app/lib/publicSiteUrl";

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ||
  process.env.NEXT_PUBLIC_FEEDBACK_EMAIL?.trim() ||
  "hello@sponsorfi.io";

/**
 * Customer support & complaints inbox (mailto only — public, client-side).
 * Separate from Connected Emails / campaign outreach; does not read IMAP or send via user SMTP.
 */
export const CUSTOMER_SUPPORT_INBOX_EMAIL =
  process.env.NEXT_PUBLIC_CUSTOMER_SUPPORT_EMAIL?.trim() ||
  process.env.NEXT_PUBLIC_FEEDBACK_INBOX_EMAIL?.trim() ||
  process.env.NEXT_PUBLIC_FEEDBACK_EMAIL?.trim() ||
  "soup2964@gmail.com";

/** Canonical site URL (Open Graph, absolute links). */
export const SITE_URL = resolvePublicSiteUrl();

/** Public API reference (e.g. Swagger). Empty hides “View API Docs” on marketing. */
export const API_DOCS_URL = process.env.NEXT_PUBLIC_API_DOCS_URL?.trim() || "";

/**
 * Feature row loop videos (local `/videos/*.mp4` or absolute CDN URLs).
 * Add files under `public/videos/` with these default names, or override via env.
 */
export type FeatureVideoSlot =
  | "emailOutreach"
  | "scheduling"
  | "sponsorManagement"
  | "emailTemplates";

const FEATURE_VIDEO_DEFAULTS: Record<FeatureVideoSlot, string> = {
  emailOutreach: "/videos/email-outreach.mp4",
  scheduling: "/videos/scheduling.mp4",
  sponsorManagement: "/videos/sponsor-management.mp4",
  emailTemplates: "/videos/email-templates.mp4",
};

const FEATURE_VIDEO_ENV: Record<FeatureVideoSlot, string | undefined> = {
  emailOutreach: process.env.NEXT_PUBLIC_FEATURE_VIDEO_EMAIL_OUTREACH?.trim(),
  scheduling: process.env.NEXT_PUBLIC_FEATURE_VIDEO_SCHEDULING?.trim(),
  sponsorManagement: process.env.NEXT_PUBLIC_FEATURE_VIDEO_SPONSOR_MANAGEMENT?.trim(),
  emailTemplates: process.env.NEXT_PUBLIC_FEATURE_VIDEO_TEMPLATES?.trim(),
};

export function featureVideoUrl(slot: FeatureVideoSlot): string {
  return FEATURE_VIDEO_ENV[slot] || FEATURE_VIDEO_DEFAULTS[slot];
}

/** Footer “Affiliates” — omit link when unset */
export const AFFILIATES_URL = process.env.NEXT_PUBLIC_AFFILIATES_URL?.trim() || "";

/** Footer “Agent Skill” repo — omit when unset */
export const AGENT_SKILL_REPO_URL =
  process.env.NEXT_PUBLIC_AGENT_SKILL_REPO_URL?.trim() || "";

/** Product Hunt page or generic PH home */
export const PRODUCT_HUNT_URL =
  process.env.NEXT_PUBLIC_PRODUCT_HUNT_URL?.trim() ||
  "https://www.producthunt.com";

/** In-app docs route; override with NEXT_PUBLIC_DOCS_URL for external docs. */
export const DOCS_URL =
  process.env.NEXT_PUBLIC_DOCS_URL?.trim() || "/dashboard/docs";

/** X profile URL for “Stay updated”. Leave unset to hide that nav item. */
export const SOCIAL_X_URL = process.env.NEXT_PUBLIC_SOCIAL_X_URL?.trim() || "";

const MAILTO_SAFE_TOTAL = 1900;

/** Prefilled mailto for the in-app Contact support dialog (complaints / help). */
export function customerSupportMailtoWithBodyHref(opts: {
  message: string;
  fromName: string;
  fromEmail: string;
  userId: string;
}): string {
  const subject = encodeURIComponent(
    `Sponsorfi — support request (${opts.fromName})`,
  );
  const footer = `\n\n—\nAccount email: ${opts.fromEmail}\nUser id: ${opts.userId}`;
  let message = opts.message.trim();
  let bodyText = message + footer;
  let body = encodeURIComponent(bodyText);
  while (body.length > MAILTO_SAFE_TOTAL && message.length > 80) {
    message = message.slice(0, Math.floor(message.length * 0.9)) + "…";
    bodyText = message + footer;
    body = encodeURIComponent(bodyText);
  }
  return `mailto:${CUSTOMER_SUPPORT_INBOX_EMAIL}?subject=${subject}&body=${body}`;
}

/** Quick mailto for “Help” / support links (same inbox as Contact support). */
export function supportMailtoHref(): string {
  const subject = encodeURIComponent("Sponsorfi — support");
  return `mailto:${CUSTOMER_SUPPORT_INBOX_EMAIL}?subject=${subject}`;
}
