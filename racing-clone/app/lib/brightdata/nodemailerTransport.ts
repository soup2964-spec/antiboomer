import nodemailer from "nodemailer";
import SMTPTransport from "nodemailer/lib/smtp-transport";
import socks from "socks";
import {
  buildBrightDataProxyUrl,
  getBrightDataProxyMode,
  shouldUseBrightDataForSmtp,
} from "@/app/lib/brightdata/proxyConfig";

/** Nodemailer supports `proxy` at runtime; @types omit it on SMTP options. */
type TransportOptions = SMTPTransport.Options & {
  proxy?: string;
  /** Pass `email_connections.id` so each mailbox gets its own Bright Data session (distinct egress IP). */
  brightDataSessionKey?: string;
};

/**
 * Nodemailer SMTP transport with optional Bright Data proxy (HTTP CONNECT or SOCKS5).
 * SOCKS5 requires the `socks` package; nodemailer loads it via `set('proxy_socks_module', socks)`.
 */
export function createSmtpTransportWithBrightDataProxy(options: TransportOptions) {
  const { brightDataSessionKey, ...rest } = options;
  const merged: TransportOptions = { ...rest };
  if (shouldUseBrightDataForSmtp()) {
    const proxyUrl = buildBrightDataProxyUrl(
      brightDataSessionKey ? { sessionKey: brightDataSessionKey } : undefined,
    );
    if (proxyUrl) {
      merged.proxy = proxyUrl;
    }
  }

  const transport = nodemailer.createTransport(merged);
  if (merged.proxy && getBrightDataProxyMode() === "socks5") {
    transport.set("proxy_socks_module", socks);
  }
  return transport;
}
