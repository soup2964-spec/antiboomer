import type { LeadRow } from "@/app/types/emailList";

const EMAIL_LIKE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i;
/** Operational hostname: no scheme/path, reasonable labels + TLD */
const HOSTNAME_LIKE =
  /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function newLeadId(index: number): string {
  try {
    const c = globalThis.crypto;
    if (c?.randomUUID) return `lead-${index}-${c.randomUUID()}`;
  } catch {
    /* ignore */
  }
  return `lead-${index}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeDomainHost(raw: string): string | null {
  let s = raw.trim().toLowerCase();
  if (!s) return null;
  s = s.replace(/^https?:\/\//i, "");
  const slash = s.indexOf("/");
  if (slash >= 0) s = s.slice(0, slash);
  const q = s.indexOf("?");
  if (q >= 0) s = s.slice(0, q);
  s = s.replace(/^www\./, "");
  if (!HOSTNAME_LIKE.test(s)) return null;
  return s;
}

/**
 * Normalizes API / LLM `leads` JSON into table rows (client + server safe, no node:crypto).
 * Rows without a plausible email are dropped — sponsor outreach requires a reachable address.
 */
export function normalizeLeadsArray(leadsRaw: unknown): LeadRow[] {
  if (!Array.isArray(leadsRaw)) return [];

  const out: LeadRow[] = [];
  let i = 0;
  for (const item of leadsRaw) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const row = item as Record<string, unknown>;
    const name = row.name;
    const title = row.title;
    const company = row.company;
    const emailRaw = row.email;
    const domainNorm = isNonEmptyString(row.domain)
      ? normalizeDomainHost(row.domain)
      : null;
    if (
      !isNonEmptyString(name) ||
      !isNonEmptyString(title) ||
      !isNonEmptyString(company) ||
      !domainNorm
    ) {
      continue;
    }
    const id =
      typeof row.id === "string" && row.id.trim().length > 0
        ? row.id.trim()
        : newLeadId(i);
    let email = "";
    if (
      isNonEmptyString(emailRaw) &&
      EMAIL_LIKE.test(String(emailRaw).trim())
    ) {
      email = String(emailRaw).trim().toLowerCase();
    }
    if (!email) continue;

    out.push({
      id,
      name: name.trim(),
      title: title.trim(),
      company: company.trim(),
      domain: domainNorm,
      email,
    });
    i += 1;
  }

  return out;
}

/** Parse `{ leads: [...] }` from an API JSON body. */
export function normalizeLeadsFromApiPayload(data: unknown): LeadRow[] {
  if (!data || typeof data !== "object" || Array.isArray(data)) return [];
  return normalizeLeadsArray((data as Record<string, unknown>).leads);
}
