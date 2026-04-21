/**
 * Bright Data proxy URLs for rotating egress IPs (HTTP/SOCKS).
 * Docs: https://docs.brightdata.com/proxy-networks — username often includes
 * `brd-customer-…-zone-…` and optional `-session-<id>` for sticky/rotating behavior.
 *
 * SMTP/IMAP through proxies is best-effort: many providers (especially Gmail) may reject
 * or throttle connections that do not match their expected IP ranges.
 */
import crypto from "crypto";

export type BrightDataProxyMode = "http" | "socks5";

function parseBool(v: string | undefined, fallback: boolean): boolean {
  if (!v) return fallback;
  const t = v.trim().toLowerCase();
  return t === "1" || t === "true" || t === "yes";
}

/** True when zone credentials are present and Bright Data is not explicitly disabled. */
export function isBrightDataConfigured(): boolean {
  if (process.env.BRIGHTDATA_DISABLED === "1" || process.env.BRIGHTDATA_DISABLED === "true") {
    return false;
  }
  const u = process.env.BRIGHTDATA_ZONE_USERNAME?.trim();
  const p = process.env.BRIGHTDATA_ZONE_PASSWORD?.trim();
  return Boolean(u && p);
}

/**
 * Sticky session id for a mailbox (e.g. email_connections.id): same key → same Bright Data
 * `-session-…` suffix → stable egress IP per connected account when using a rotating pool.
 */
function withStableSessionUsername(baseUsername: string, sessionKey: string): string {
  if (baseUsername.includes("-session-")) {
    return baseUsername;
  }
  const suffix = crypto.createHash("sha256").update(sessionKey).digest("hex").slice(0, 16);
  return `${baseUsername}-session-${suffix}`;
}

/** Random session (e.g. HTTP API calls where you want a fresh IP when rotation is on). */
function withRandomSessionUsername(baseUsername: string): string {
  if (baseUsername.includes("-session-")) {
    return baseUsername;
  }
  const session = crypto.randomBytes(5).toString("hex");
  return `${baseUsername}-session-${session}`;
}

function rotationEnabled(): boolean {
  return parseBool(process.env.BRIGHTDATA_ROTATE_SESSION, true);
}

export function getBrightDataProxyMode(): BrightDataProxyMode {
  const m = process.env.BRIGHTDATA_PROXY_MODE?.trim().toLowerCase();
  if (m === "socks5" || m === "socks") return "socks5";
  return "http";
}

export type BuildBrightDataProxyUrlOptions = {
  /** When set (e.g. email_connections.id), Bright Data keeps a stable session per mailbox. */
  sessionKey?: string;
};

/**
 * Single proxy URL for this request/connection.
 * - With `sessionKey`: sticky `-session-…` per key (one egress IP per connected mailbox for SMTP/IMAP).
 * - Without `sessionKey`: random session when `BRIGHTDATA_ROTATE_SESSION` is true (HTTP fetch), else bare zone user.
 */
export function buildBrightDataProxyUrl(opts?: BuildBrightDataProxyUrlOptions): string | null {
  if (!isBrightDataConfigured()) return null;

  const rawUser = process.env.BRIGHTDATA_ZONE_USERNAME!.trim();
  const password = process.env.BRIGHTDATA_ZONE_PASSWORD!.trim();
  const host = process.env.BRIGHTDATA_HOST?.trim() || "brd.superproxy.io";
  const mode = getBrightDataProxyMode();

  const httpPort = Number.parseInt(process.env.BRIGHTDATA_HTTP_PORT || "33335", 10);
  const socksPort = Number.parseInt(process.env.BRIGHTDATA_SOCKS_PORT || "22228", 10);

  let username: string;
  if (opts?.sessionKey) {
    username = withStableSessionUsername(rawUser, opts.sessionKey);
  } else if (rotationEnabled()) {
    username = withRandomSessionUsername(rawUser);
  } else {
    username = rawUser;
  }

  if (mode === "socks5") {
    const port = Number.isFinite(socksPort) ? socksPort : 22228;
    const u = new URL(`socks5://${host}`);
    u.port = String(port);
    u.username = username;
    u.password = password;
    return u.toString();
  }

  const port = Number.isFinite(httpPort) ? httpPort : 33335;
  const u = new URL(`http://${host}`);
  u.port = String(port);
  u.username = username;
  u.password = password;
  return u.toString();
}

export function shouldUseBrightDataForOutboundFetch(): boolean {
  if (!isBrightDataConfigured()) return false;
  return parseBool(process.env.BRIGHTDATA_USE_FOR_HTTP, true);
}

export function shouldUseBrightDataForSmtp(): boolean {
  if (!isBrightDataConfigured()) return false;
  return parseBool(process.env.BRIGHTDATA_USE_FOR_SMTP, true);
}

export function shouldUseBrightDataForImap(): boolean {
  if (!isBrightDataConfigured()) return false;
  return parseBool(process.env.BRIGHTDATA_USE_FOR_IMAP, true);
}
