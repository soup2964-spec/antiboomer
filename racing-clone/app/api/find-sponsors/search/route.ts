import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

/** Allow long KIE + web-search runs on Vercel (plan limits still apply). */
export const maxDuration = 300;
import { buildSponsorSearchPrompt } from "@/app/lib/findSponsors/buildPrompt";
import { callKieChatCompletions } from "@/app/lib/findSponsors/kieChat";
import { FIND_SPONSORS_RESPONSE_FORMAT } from "@/app/lib/findSponsors/kieStructuredOutput";
import {
  KIE_FIND_SPONSORS_CHAT_URL,
  KIE_FIND_SPONSORS_SEARCH_TOOL_NAME,
} from "@/app/lib/findSponsors/kieModelConfig";
import { parseLeadsFromAssistantContent } from "@/app/lib/findSponsors/parseKieLeads";
import {
  filterLeadsExcludingSavedEmails,
  parseExcludeEmailsFromRequest,
} from "@/app/lib/findSponsors/filterLeadsByEmail";

/** Max emails accepted on excludeEmails[] per request (abuse / body-size guard). */
const MAX_EXCLUDE_EMAILS_FROM_CLIENT = 2500;

/** Reject oversized JSON bodies before parsing (cost / DoS guard for KIE route). */
const MAX_FIND_SPONSORS_BODY_BYTES = 512_000;

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function findSponsorsResponseDebugEnabled(): boolean {
  const v = process.env.FIND_SPONSORS_DEBUG?.trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes";
}

function kieHostFromUrl(u: string): string {
  try {
    return new URL(u).hostname;
  } catch {
    return "api.kie.ai";
  }
}

/**
 * Only honored when `NODE_ENV === "development"` (i.e. `next dev`).
 * Never on Vercel — blocks mis-set NODE_ENV on a hosted preview.
 */
function findSponsorsDevAuthBypassEnabled(): boolean {
  if (process.env.VERCEL === "1") return false;
  if (process.env.NODE_ENV !== "development") return false;
  const v = process.env.FIND_SPONSORS_DEV_SKIP_AUTH?.trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes";
}

export async function POST(request: Request) {
  const lenHeader = request.headers.get("content-length");
  if (lenHeader) {
    const n = Number.parseInt(lenHeader, 10);
    if (Number.isFinite(n) && n > MAX_FIND_SPONSORS_BODY_BYTES) {
      return NextResponse.json({ error: "Request body too large" }, { status: 413 });
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  if (rawBody.length > MAX_FIND_SPONSORS_BODY_BYTES) {
    return NextResponse.json({ error: "Request body too large" }, { status: 413 });
  }

  const bypass = findSponsorsDevAuthBypassEnabled();
  const { userId } = await auth();
  // #region agent log
  fetch("http://127.0.0.1:7699/ingest/f912ed9f-67a4-46ed-bdb3-ccf989ccec9b",{method:"POST",headers:{"Content-Type":"application/json","X-Debug-Session-Id":"474b4b"},body:JSON.stringify({sessionId:"474b4b",runId:"sec-audit-1",hypothesisId:"H4",location:"app/api/find-sponsors/search/route.ts:POST",message:"Find-sponsors auth gate evaluated",data:{isAuthenticated:Boolean(userId),devBypassEnabled:bypass,isVercel:process.env.VERCEL==="1",nodeEnv:process.env.NODE_ENV??null},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  if (!userId && !bypass) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (bypass && !userId) {
    console.warn(
      "[find-sponsors] FIND_SPONSORS_DEV_SKIP_AUTH is on — Clerk auth skipped (dev only).",
    );
  }

  const apiKey = process.env.KIE_API_KEY?.trim();
  if (!apiKey) {
    const hasKey =
      typeof process.env.KIE_API_KEY === "string" &&
      process.env.KIE_API_KEY.length > 0;
    return NextResponse.json(
      {
        error: hasKey
          ? "Server misconfigured: KIE_API_KEY is set but empty or whitespace-only in .env.local"
          : "Server misconfigured: KIE_API_KEY is missing from environment (add KIE_API_KEY=... to .env.local and restart npm run dev)",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = rawBody.trim() === "" ? null : JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Expected JSON object" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const city = b.city;
  const zipCode = b.zipCode;
  const businessType = b.businessType;
  const excludeList = parseExcludeEmailsFromRequest(
    b.excludeEmails,
    MAX_EXCLUDE_EMAILS_FROM_CLIENT,
  );
  const excludeEmailSet = new Set(excludeList);

  if (!isNonEmptyString(city) || !isNonEmptyString(zipCode)) {
    return NextResponse.json(
      { error: "city and zipCode are required" },
      { status: 400 },
    );
  }

  const biz =
    typeof businessType === "string" ? businessType : "";

  const url = KIE_FIND_SPONSORS_CHAT_URL;
  /** Grounded results need `googleSearch`; without it the model often invents plausible "local" businesses. Default ON; set KIE_USE_WEB_SEARCH=0 to disable. */
  const webSearchEnv = process.env.KIE_USE_WEB_SEARCH?.trim().toLowerCase();
  const useWebSearch =
    webSearchEnv !== "0" &&
    webSearchEnv !== "false" &&
    webSearchEnv !== "off" &&
    webSearchEnv !== "no";
  const useJsonSchema =
    process.env.KIE_USE_JSON_SCHEMA !== "0" &&
    process.env.KIE_USE_JSON_SCHEMA !== "false";
  /** Default 5m when unset — matches `maxDuration`; web-search sponsor runs often exceed 2m. Override with KIE_TIMEOUT_MS. */
  const timeoutMs = Math.min(
    Math.max(Number(process.env.KIE_TIMEOUT_MS) || 300_000, 10_000),
    300_000,
  );

  const prompt = buildSponsorSearchPrompt({
    city: city.trim(),
    zipCode: zipCode.trim(),
    businessType: biz.trim(),
    excludeEmails: excludeList,
  });

  if (process.env.NODE_ENV === "development") {
    console.info("[find-sponsors] KIE request starting", {
      endpoint: url,
      webSearch: useWebSearch,
    });
  }

  const kie = await callKieChatCompletions({
    apiKey,
    url,
    userText: prompt,
    useWebSearchTool: useWebSearch,
    searchToolName: useWebSearch ? KIE_FIND_SPONSORS_SEARCH_TOOL_NAME : undefined,
    responseFormat: useJsonSchema ? FIND_SPONSORS_RESPONSE_FORMAT : undefined,
    timeoutMs,
  });

  if (!kie.ok) {
    console.error("[find-sponsors] KIE error", kie.status, kie.message);
    return NextResponse.json(
      {
        error: kie.message || "KIE request failed",
        ...(findSponsorsResponseDebugEnabled()
          ? {
              debug: {
                kieRequestSent: true,
                kieHost: kieHostFromUrl(url),
                upstreamReportedStatus: kie.status,
              },
            }
          : {}),
      },
      { status: kie.status >= 400 && kie.status < 600 ? kie.status : 502 },
    );
  }

  if (process.env.NODE_ENV === "development") {
    console.info("[find-sponsors] KIE HTTP OK (model responded)", {
      assistantChars: kie.content.length,
      webSearch: useWebSearch,
    });
  }

  const parsedRaw = parseLeadsFromAssistantContent(kie.content);
  if (parsedRaw.length === 0) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[find-sponsors] KIE returned assistant text, but 0 rows passed validation — model ran; check JSON shape vs. leadsFromJson rules",
      );
    }
    const parseFail = NextResponse.json(
      {
        error:
          "Could not parse sponsor results from the model. Try again or adjust your search.",
        leads: [],
        ...(findSponsorsResponseDebugEnabled()
          ? {
              debug: {
                kieModelResponded: true,
                kieHost: kieHostFromUrl(url),
                upstreamHttpStatus: kie.upstreamHttpStatus,
                upstreamCompletionId: kie.upstreamCompletionId ?? null,
                assistantCharacterCount: kie.content.length,
                webSearchTool: useWebSearch,
                leadsParsed: 0,
              },
            }
          : {}),
      },
      { status: 422 },
    );
    parseFail.headers.set("X-Find-Sponsors-Kie-Invoked", "true");
    parseFail.headers.set(
      "X-Find-Sponsors-Assistant-Chars",
      String(kie.content.length),
    );
    parseFail.headers.set("X-Find-Sponsors-Kie-WebSearch", useWebSearch ? "on" : "off");
    parseFail.headers.set("X-Find-Sponsors-Kie-Endpoint", "gemini-3.1-pro");
    return parseFail;
  }

  const leads = filterLeadsExcludingSavedEmails(parsedRaw, excludeEmailSet);
  const allFilteredAsSaved =
    parsedRaw.length > 0 && leads.length === 0 && excludeEmailSet.size > 0;

  if (process.env.NODE_ENV === "development") {
    console.info("[find-sponsors] KIE OK", {
      endpoint: url,
      webSearch: useWebSearch,
      parsedCount: parsedRaw.length,
      leadCount: leads.length,
      allFilteredAsSaved,
    });
  }

  const res = NextResponse.json({
    leads,
    ...(allFilteredAsSaved
      ? {
          message:
            "Every lead from this search was already in your saved email lists, so nothing new was shown.",
        }
      : {}),
    ...(findSponsorsResponseDebugEnabled()
      ? {
          debug: {
            kieModelResponded: true,
            kieHost: kieHostFromUrl(url),
            upstreamHttpStatus: kie.upstreamHttpStatus,
            upstreamCompletionId: kie.upstreamCompletionId ?? null,
            assistantCharacterCount: kie.content.length,
            webSearchTool: useWebSearch,
            leadsParsed: parsedRaw.length,
            leadsAfterSavedFilter: leads.length,
            leadsReturned: leads.length,
            allFilteredAsSaved,
          },
        }
      : {}),
  });
  res.headers.set("X-Find-Sponsors-Kie-Invoked", "true");
  res.headers.set(
    "X-Find-Sponsors-Assistant-Chars",
    String(kie.content.length),
  );
  res.headers.set("X-Find-Sponsors-Kie-WebSearch", useWebSearch ? "on" : "off");
  res.headers.set("X-Find-Sponsors-Kie-Endpoint", "gemini-3.1-pro");
  return res;
}
