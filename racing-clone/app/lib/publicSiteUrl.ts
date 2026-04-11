/**
 * Canonical https origin for OG metadata, Stripe fallbacks, unsubscribe links, etc.
 *
 * After adding or changing a production custom domain in Vercel:
 * 1. Set NEXT_PUBLIC_SITE_URL (and optionally NEXT_PUBLIC_APP_URL) to https://your-domain.com
 * 2. Trigger a new deployment — env and domain changes do not rebuild the app by themselves.
 */

const DEFAULT_SITE = "https://sponsorfi.io";

function normalizeToOrigin(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return DEFAULT_SITE;
  try {
    const u = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    return `${u.protocol}//${u.host}`;
  } catch {
    return trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
  }
}

export function resolvePublicSiteUrl(): string {
  const explicit =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return normalizeToOrigin(explicit);
  }

  const prodHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodHost) {
    const host = prodHost
      .replace(/^https?:\/\//, "")
      .split("/")[0]
      ?.replace(/\/+$/, "");
    if (host) return `https://${host}`;
  }

  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) {
    const host = vercel
      .replace(/^https?:\/\//, "")
      .split("/")[0]
      ?.replace(/\/+$/, "");
    if (host) return `https://${host}`;
  }

  return DEFAULT_SITE;
}
