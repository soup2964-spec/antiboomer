import { createHmac, timingSafeEqual } from "crypto";

export type UnsubscribePayload = {
  connectionId: string;
  email: string;
  exp: number;
};

function getUnsubscribeSecret(): string {
  const s = process.env.OUTREACH_UNSUBSCRIBE_SECRET?.trim();
  if (!s) {
    throw new Error("OUTREACH_UNSUBSCRIBE_SECRET is not configured");
  }
  return s;
}

function base64UrlEncode(buf: Buffer): string {
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlDecode(s: string): Buffer {
  const pad = 4 - (s.length % 4 || 4);
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(pad % 4);
  return Buffer.from(b64, "base64");
}

export function signUnsubscribeToken(payload: UnsubscribePayload): string {
  const secret = getUnsubscribeSecret();
  const body = JSON.stringify(payload);
  const bodyB64 = base64UrlEncode(Buffer.from(body, "utf8"));
  const sig = createHmac("sha256", secret).update(bodyB64).digest();
  const sigB64 = base64UrlEncode(sig);
  return `${bodyB64}.${sigB64}`;
}

export function verifyUnsubscribeToken(token: string): UnsubscribePayload | null {
  const secret = process.env.OUTREACH_UNSUBSCRIBE_SECRET?.trim();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [bodyB64, sigB64] = parts;
  if (!bodyB64 || !sigB64) return null;

  let expectedSig: Buffer;
  try {
    expectedSig = createHmac("sha256", secret).update(bodyB64).digest();
  } catch {
    return null;
  }

  let sig: Buffer;
  try {
    sig = base64UrlDecode(sigB64);
  } catch {
    return null;
  }
  if (sig.length !== expectedSig.length || !timingSafeEqual(sig, expectedSig)) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(base64UrlDecode(bodyB64).toString("utf8"));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const o = parsed as Record<string, unknown>;
  if (typeof o.connectionId !== "string" || typeof o.email !== "string" || typeof o.exp !== "number") {
    return null;
  }
  const email = o.email.trim().toLowerCase();
  if (!email) return null;
  if (Date.now() / 1000 > o.exp) return null;

  return { connectionId: o.connectionId, email, exp: o.exp };
}

export function defaultUnsubscribeExpirySeconds(): number {
  return Math.floor(Date.now() / 1000) + 90 * 24 * 60 * 60;
}
