import { fetch as undiciFetch, ProxyAgent, type RequestInit as UndiciRequestInit } from "undici";
import { buildBrightDataProxyUrl, shouldUseBrightDataForOutboundFetch } from "@/app/lib/brightdata/proxyConfig";

/**
 * `fetch` that optionally routes HTTPS through Bright Data (rotating residential/datacenter pool).
 * Uses the standard `RequestInit` shape; undici’s typings differ slightly, so we bridge with a cast.
 */
export async function fetchWithBrightData(
  input: string | URL,
  init?: RequestInit,
): Promise<Response> {
  if (!shouldUseBrightDataForOutboundFetch()) {
    return fetch(input, init);
  }

  const proxyUrl = buildBrightDataProxyUrl();
  if (!proxyUrl) {
    return fetch(input, init);
  }

  const dispatcher = new ProxyAgent(proxyUrl);
  // Undici’s `Response` differs slightly from DOM `Response` in typings; runtime is compatible.
  return undiciFetch(input, {
    ...init,
    dispatcher,
  } as UndiciRequestInit) as unknown as Promise<Response>;
}
