/** Result of a DeBounce (or compatible) email verification call — stored on each lead JSON. */
export type EmailVerificationStatus = "safe" | "risky" | "invalid" | "unknown" | "error";

export type EmailVerificationSnapshot = {
  status: EmailVerificationStatus;
  /** DeBounce `result` text e.g. "Safe to Send" */
  result?: string;
  /** DeBounce `reason` or error detail */
  reason?: string;
  /** DeBounce result `code` */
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
  /** Set after running DeBounce verification from the Lists dashboard */
  emailVerification?: EmailVerificationSnapshot;
};

export type SavedEmailList = {
  id: string;
  name: string;
  createdAt: string;
  leads: LeadRow[];
};
