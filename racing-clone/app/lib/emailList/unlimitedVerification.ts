/**
 * Accounts that bypass monthly `reserve_email_verification_quota` (see verify API route).
 * Add more via comma-separated UNLIMITED_EMAIL_VERIFICATION_EMAILS in env (lowercased match).
 */
const BUILTIN_UNLIMITED_VERIFICATION_EMAILS = new Set(["soup2964@gmail.com"]);

export function hasUnlimitedEmailVerifications(primaryEmail: string | undefined): boolean {
  if (!primaryEmail?.trim()) return false;
  const normalized = primaryEmail.trim().toLowerCase();
  if (BUILTIN_UNLIMITED_VERIFICATION_EMAILS.has(normalized)) return true;
  const fromEnv = (process.env.UNLIMITED_EMAIL_VERIFICATION_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return fromEnv.includes(normalized);
}
