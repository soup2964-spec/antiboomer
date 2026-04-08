/** Result of MyEmailVerifier (or compatible) email verification — stored on each lead JSON. */
export type EmailVerificationStatus = "safe" | "risky" | "invalid" | "unknown" | "error";

export type EmailVerificationSnapshot = {
  status: EmailVerificationStatus;
  /** Provider status text e.g. MyEmailVerifier `Status` */
  result?: string;
  /** Provider diagnosis / error detail */
  reason?: string;
  /** Optional provider code */
  code?: string;
  checkedAt: string;
};

export type LeadRow = {
  id: string;
  /** Best-guess owner / principal / contact name from public signals */
  name: string;
  title: string;
  company: string;
  /** Real business hostname, e.g. acme.com — Find Sponsors fills this; older saved lists may omit */
  domain?: string;
  email: string;
  /** Set after running email verification from the Lists dashboard */
  emailVerification?: EmailVerificationSnapshot;
};

export type SavedEmailList = {
  id: string;
  name: string;
  createdAt: string;
  leads: LeadRow[];
};
