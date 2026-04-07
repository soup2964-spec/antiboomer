import type { LeadRow, SavedEmailList } from "@/app/types/emailList";

const EMAIL_VERIFICATION_STATUSES = new Set([
  "safe",
  "risky",
  "invalid",
  "unknown",
  "error",
]);

function isOptionalEmailVerification(v: unknown): boolean {
  if (v === undefined) return true;
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const o = v as Record<string, unknown>;
  if (
    typeof o.checkedAt !== "string" ||
    typeof o.status !== "string" ||
    !EMAIL_VERIFICATION_STATUSES.has(o.status)
  ) {
    return false;
  }
  if (o.result !== undefined && typeof o.result !== "string") return false;
  if (o.reason !== undefined && typeof o.reason !== "string") return false;
  if (o.code !== undefined && typeof o.code !== "string") return false;
  return true;
}

export function isLeadRow(v: unknown): v is LeadRow {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  const domainOk =
    typeof o.domain === "string" ||
    o.domain === undefined; /* older saved lists */
  return (
    typeof o.id === "string" &&
    typeof o.name === "string" &&
    typeof o.title === "string" &&
    typeof o.company === "string" &&
    typeof o.email === "string" &&
    domainOk &&
    isOptionalEmailVerification(o.emailVerification)
  );
}

export function isSavedEmailList(v: unknown): v is SavedEmailList {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  if (
    typeof o.id !== "string" ||
    typeof o.name !== "string" ||
    typeof o.createdAt !== "string" ||
    !Array.isArray(o.leads)
  ) {
    return false;
  }
  return o.leads.every(isLeadRow);
}
