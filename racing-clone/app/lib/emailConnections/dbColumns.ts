/** Columns returned to the client (no secrets) — keep in sync with GET/POST/PATCH routes. */
const PUBLIC_EMAIL_CONNECTION_COLS_BASE =
  "id, clerk_user_id, email, provider, imap_host, imap_port, imap_secure, smtp_host, smtp_port, smtp_secure, created_at, updated_at";

const PUBLIC_EMAIL_CONNECTION_COLS_WITH_PHYSICAL = `${PUBLIC_EMAIL_CONNECTION_COLS_BASE}, physical_address`;

/** Use when `physical_address` is not migrated yet (003 only). */
export function selectPublicEmailConnectionColumnsBase(): string {
  return PUBLIC_EMAIL_CONNECTION_COLS_BASE;
}

/** physical_address only (no warmup columns). */
export function selectPublicEmailConnectionColumnsPhysicalOnly(): string {
  return PUBLIC_EMAIL_CONNECTION_COLS_WITH_PHYSICAL;
}

export function selectPublicEmailConnectionColumns(): string {
  return `${PUBLIC_EMAIL_CONNECTION_COLS_WITH_PHYSICAL}, warmup_enabled, warmup_started_at`;
}

/** PostgREST / Postgres when migration 006 was not applied. */
export function isMissingPhysicalAddressColumnError(error: { message?: string } | null | undefined): boolean {
  const m = (error?.message ?? "").toLowerCase();
  if (!m.includes("physical_address")) return false;
  return (
    m.includes("does not exist") ||
      m.includes("schema cache") ||
      m.includes("could not find") ||
      m.includes("unknown column")
  );
}

export function isMissingWarmupColumnError(error: { message?: string } | null | undefined): boolean {
  const m = (error?.message ?? "").toLowerCase();
  if (!m.includes("warmup")) return false;
  return (
    m.includes("does not exist") ||
    m.includes("schema cache") ||
    m.includes("could not find") ||
    m.includes("unknown column")
  );
}
