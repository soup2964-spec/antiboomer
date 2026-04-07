import type { LeadRow } from "@/app/types/emailList";

const EMAIL_LIKE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i;

export function normalizeEmailKey(raw: string): string {
  return raw.trim().toLowerCase();
}

/**
 * Parses client-supplied exclude list from the API body (bounded for safety).
 */
export function parseExcludeEmailsFromRequest(value: unknown, maxItems: number): string[] {
  if (!Array.isArray(value) || maxItems <= 0) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== "string") continue;
    const k = normalizeEmailKey(item);
    if (!EMAIL_LIKE.test(k) || seen.has(k)) continue;
    seen.add(k);
    out.push(k);
    if (out.length >= maxItems) break;
  }
  return out;
}

/** Drop leads whose email appears in `excludeLowercase` (already-saved addresses). */
export function filterLeadsExcludingSavedEmails(
  leads: LeadRow[],
  excludeLowercase: Set<string>,
): LeadRow[] {
  if (excludeLowercase.size === 0) return leads;
  return leads.filter((l) => !excludeLowercase.has(normalizeEmailKey(l.email)));
}

/** Keep first row per normalized email; skips rows without a valid-looking email. */
export function dedupeLeadsByEmail(leads: LeadRow[]): LeadRow[] {
  const seen = new Set<string>();
  const out: LeadRow[] = [];
  for (const l of leads) {
    const k = normalizeEmailKey(l.email);
    if (!EMAIL_LIKE.test(k) || seen.has(k)) continue;
    seen.add(k);
    out.push(l);
  }
  return out;
}
