/** Columns returned to the client (no secrets) — keep in sync with GET/POST/PATCH routes. */
export function selectPublicEmailConnectionColumns(): string {
  return "id, clerk_user_id, email, provider, imap_host, imap_port, imap_secure, smtp_host, smtp_port, smtp_secure, physical_address, created_at, updated_at";
}
