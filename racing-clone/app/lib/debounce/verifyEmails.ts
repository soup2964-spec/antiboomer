/**
 * DeBounce single-email validation (https://api.debounce.io/v1/)
 * Docs: https://developers.debounce.io/
 */

import type { EmailVerificationSnapshot } from "@/app/types/emailList";

type DebounceApiOk = {
  success?: string;
  debounce?: {
    email?: string;
    code?: string;
    result?: string;
    reason?: string;
  };
};

function mapDebounceToSnapshot(
  debounce: NonNullable<DebounceApiOk["debounce"]>,
): EmailVerificationSnapshot {
  const result = (debounce.result ?? "").trim();
  const reason = debounce.reason?.trim();
  const code = debounce.code?.trim();

  const r = result.toLowerCase();
  let status: EmailVerificationSnapshot["status"];

  if (r.includes("safe to send")) {
    status = "safe";
  } else if (r.includes("invalid") || r.includes("not valid")) {
    status = "invalid";
  } else if (
    r.includes("risky") ||
    r.includes("disposable") ||
    r.includes("accept all") ||
    r.includes("catch-all")
  ) {
    status = "risky";
  } else if (r.length > 0) {
    status = "unknown";
  } else {
    status = "unknown";
  }

  return {
    status,
    result: result || undefined,
    reason: reason || undefined,
    code: code || undefined,
    checkedAt: new Date().toISOString(),
  };
}

export async function verifyEmailWithDebounce(
  email: string,
  apiKey: string,
  signal?: AbortSignal,
): Promise<
  { ok: true; snapshot: EmailVerificationSnapshot } | { ok: false; error: string }
> {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) {
    return { ok: false, error: "Empty email" };
  }

  const url = new URL("https://api.debounce.io/v1/");
  url.searchParams.set("email", trimmed);
  url.searchParams.set("api_key", apiKey);

  try {
    const res = await fetch(url.toString(), {
      method: "GET",
      signal,
      headers: { Accept: "application/json" },
    });

    const rawText = await res.text();
    let json: unknown;
    try {
      json = JSON.parse(rawText) as unknown;
    } catch {
      return {
        ok: false,
        error: res.ok ? "Invalid JSON from DeBounce" : rawText.slice(0, 200),
      };
    }

    const body = json as DebounceApiOk;
    if (!res.ok) {
      return {
        ok: false,
        error:
          (typeof body === "object" &&
            body &&
            "debounce" in body &&
            typeof (body as { debounce?: { result?: string } }).debounce?.result ===
              "string" &&
            (body as { debounce: { result: string } }).debounce.result) ||
          rawText.slice(0, 200),
      };
    }

    const d = body.debounce;
    if (!d || typeof d !== "object") {
      return { ok: false, error: "Missing debounce payload" };
    }

    const s: unknown = body.success;
    const failed =
      s === "0" ||
      s === "false" ||
      s === false ||
      s === 0;
    if (failed) {
      return {
        ok: false,
        error: (d.result as string | undefined)?.trim() || "DeBounce validation failed",
      };
    }

    return { ok: true, snapshot: mapDebounceToSnapshot(d) };
  } catch (e) {
    const aborted = e instanceof Error && e.name === "AbortError";
    return { ok: false, error: aborted ? "Verification cancelled" : "DeBounce request failed" };
  }
}

/** Run async tasks with limited concurrency. */
export async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  if (items.length === 0) return [];

  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    for (;;) {
      const idx = nextIndex++;
      if (idx >= items.length) break;
      results[idx] = await fn(items[idx], idx);
    }
  }

  const workers = Math.min(Math.max(1, concurrency), items.length);
  await Promise.all(Array.from({ length: workers }, () => worker()));
  return results;
}
