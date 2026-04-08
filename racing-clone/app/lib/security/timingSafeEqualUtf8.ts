import { timingSafeEqual } from "node:crypto";

/** Constant-time comparison for secrets (UTF-8). Length mismatch returns false without leaking timing on the secret body. */
export function timingSafeEqualUtf8(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, "utf8");
    const bb = Buffer.from(b, "utf8");
    if (ba.length !== bb.length) return false;
    return timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}
