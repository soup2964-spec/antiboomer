import { resolvePublicSiteUrl } from "@/app/lib/publicSiteUrl";

/**
 * Public origin for absolute outreach links (unsubscribe, etc.).
 * Matches SITE_URL resolution (env → Vercel production host → deployment URL → default).
 */
export function getPublicAppOrigin(): string {
  return resolvePublicSiteUrl();
}
