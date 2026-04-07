import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const ALGO = "aes-256-gcm";
const IV_LEN = 12;
const TAG_LEN = 16;

function getKey(): Buffer {
  const b64 = process.env.EMAIL_CONNECTIONS_ENCRYPTION_KEY;
  if (!b64?.trim()) {
    throw new Error("EMAIL_CONNECTIONS_ENCRYPTION_KEY is not set");
  }
  const key = Buffer.from(b64.trim(), "base64");
  if (key.length !== 32) {
    throw new Error("EMAIL_CONNECTIONS_ENCRYPTION_KEY must decode to 32 bytes (use base64)");
  }
  return key;
}

export function encryptAppPassword(plain: string): string {
  const key = getKey();
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv(ALGO, key, iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString("base64");
}

export function decryptAppPassword(payload: string): string {
  const key = getKey();
  const buf = Buffer.from(payload, "base64");
  if (buf.length < IV_LEN + TAG_LEN + 1) {
    throw new Error("Invalid ciphertext");
  }
  const iv = buf.subarray(0, IV_LEN);
  const tag = buf.subarray(IV_LEN, IV_LEN + TAG_LEN);
  const data = buf.subarray(IV_LEN + TAG_LEN);
  const decipher = createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

export function hasEncryptionKeyConfigured(): boolean {
  try {
    getKey();
    return true;
  } catch {
    return false;
  }
}
