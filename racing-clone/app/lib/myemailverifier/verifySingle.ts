/**
 * MyEmailVerifier single-email validation (recommended for automation).
 * Docs: https://github.com/pat-myemailverifier/myemailverifier-api
 * Endpoint: https://api.myemailverifier.com/api/validate_single.php
 *
 * Bulk file upload (async): POST https://client.myemailverifier.com/verifier/upload_file
 * — better for large lists outside this route; this module uses validate_single for batches ≤40.
 */

import type { EmailVerificationSnapshot } from "@/app/types/emailList";

type ValidateSingleResponse = {
  Address?: string;
  Status?: string;
  Diagnosis?: string;
  catch_all?: string;
  Disposable_Domain?: string;
  Role_Based?: string;
  Free_Domain?: string;
  Greylisted?: string;
  /** Some errors return a message field */
  error?: string;
  message?: string;
};

function mapStatusToSnapshot(data: ValidateSingleResponse): EmailVerificationSnapshot {
  const statusRaw = (data.Status ?? "").trim();
  const diagnosis = (data.Diagnosis ?? "").trim();
  const s = statusRaw.toLowerCase();

  let status: EmailVerificationSnapshot["status"];

  if (s === "valid") {
    status = "safe";
  } else if (s === "invalid" || s.includes("invalid")) {
    status = "invalid";
  } else if (
    s.includes("unknown") ||
    s.includes("greylist") ||
    data.Greylisted === "true"
  ) {
    status = "unknown";
  } else if (
    s.includes("catch") ||
    data.catch_all === "true" ||
    data.Disposable_Domain === "true" ||
    s.includes("risk") ||
    s.includes("disposable")
  ) {
    status = "risky";
  } else if (statusRaw.length > 0) {
    status = "unknown";
  } else {
    status = "unknown";
  }

  return {
    status,
    result: statusRaw || undefined,
    reason: diagnosis || undefined,
    code: undefined,
    checkedAt: new Date().toISOString(),
  };
}

export async function verifyEmailWithMyEmailVerifier(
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

  const url = new URL("https://api.myemailverifier.com/api/validate_single.php");
  url.searchParams.set("apikey", apiKey);
  url.searchParams.set("email", trimmed);

  try {
    const { fetchWithBrightData } = await import("@/app/lib/brightdata/proxyFetch");
    const res = await fetchWithBrightData(url.toString(), {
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
        error: res.ok ? "Invalid JSON from MyEmailVerifier" : rawText.slice(0, 200),
      };
    }

    const body = json as ValidateSingleResponse;

    if (!res.ok) {
      const msg =
        (typeof body.message === "string" && body.message) ||
        (typeof body.error === "string" && body.error) ||
        rawText.slice(0, 200);
      return { ok: false, error: msg };
    }

    if (body.error || (body.Status === undefined && body.Address === undefined)) {
      const msg =
        (typeof body.error === "string" && body.error) ||
        (typeof body.message === "string" && body.message) ||
        "MyEmailVerifier validation failed";
      return { ok: false, error: msg };
    }

    return { ok: true, snapshot: mapStatusToSnapshot(body) };
  } catch (e) {
    const aborted = e instanceof Error && e.name === "AbortError";
    return {
      ok: false,
      error: aborted ? "Verification cancelled" : "MyEmailVerifier request failed",
    };
  }
}
