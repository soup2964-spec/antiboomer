/**
 * Safe in-app path for post-auth redirects (Clerk `redirect_url` / our query param).
 */
export function getRedirectDestination(
  raw: string | null | undefined,
  fallback: string,
): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return fallback;
  }
  return raw;
}
