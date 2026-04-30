type KieMessageContent = { type: "text"; text: string };

type KieJsonSchemaFormat = {
  type: "json_schema";
  json_schema: {
    name: string;
    strict?: boolean;
    schema: Record<string, unknown>;
  };
};

type KieChatRequest = {
  messages: Array<{
    role: "user" | "system" | "assistant" | "developer";
    content: KieMessageContent[] | string;
  }>;
  tools?: Array<{ type: "function"; function: { name: string } }>;
  reasoning_effort?: "low" | "high";
  /** Must be false for this app — we parse a single JSON completion, not SSE. */
  stream?: boolean;
  response_format?: KieJsonSchemaFormat;
};

function extractKieCompletionId(json: unknown): string | undefined {
  if (!json || typeof json !== "object") return undefined;
  const root = json as Record<string, unknown>;
  const inner =
    root.data !== undefined && typeof root.data === "object" && root.data !== null
      ? (root.data as Record<string, unknown>)
      : root;
  const id = inner.id;
  return typeof id === "string" && id.length > 0 ? id : undefined;
}

function getAssistantTextFromPayload(json: unknown): string | null {
  if (!json || typeof json !== "object") return null;
  const root = json as Record<string, unknown>;

  const inner =
    root.data !== undefined && typeof root.data === "object" && root.data !== null
      ? (root.data as Record<string, unknown>)
      : root;

  const choices = inner.choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;
  const first = choices[0];
  if (!first || typeof first !== "object") return null;
  const firstRecord = first as Record<string, unknown>;
  const message = (first as Record<string, unknown>).message;
  if (message && typeof message === "object") {
    const content = (message as Record<string, unknown>).content;
    if (typeof content === "string") return content;
    if (Array.isArray(content)) {
      const texts = content
        .filter((p): p is Record<string, unknown> => !!p && typeof p === "object")
        .map((p) => {
          const directText = p.text;
          if (typeof directText === "string") return directText;
          if (directText && typeof directText === "object") {
            const value = (directText as Record<string, unknown>).value;
            if (typeof value === "string") return value;
          }
          const outputText = p.output_text;
          if (typeof outputText === "string") return outputText;
          return "";
        })
        .filter((t) => t.length > 0);
      if (texts.length > 0) return texts.join("\n");
    }
  }

  const choiceText = firstRecord.text;
  if (typeof choiceText === "string" && choiceText.trim().length > 0) return choiceText;

  const delta = firstRecord.delta;
  if (delta && typeof delta === "object") {
    const deltaContent = (delta as Record<string, unknown>).content;
    if (typeof deltaContent === "string" && deltaContent.trim().length > 0) {
      return deltaContent;
    }
  }

  const outputText = (inner as { output_text?: unknown }).output_text;
  if (typeof outputText === "string" && outputText.trim().length > 0) {
    return outputText;
  }

  const output = (inner as { output?: unknown }).output;
  if (Array.isArray(output)) {
    const parts = output.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const i = item as { content?: unknown; type?: unknown };
      if (Array.isArray(i.content)) {
        return i.content
          .filter((c): c is { text?: unknown; type?: unknown } => !!c && typeof c === "object")
          .map((c) => {
            if (typeof c.text === "string") return c.text;
            if (c.text && typeof c.text === "object") {
              const value = (c.text as Record<string, unknown>).value;
              if (typeof value === "string") return value;
            }
            return "";
          })
          .filter((t) => t.length > 0);
      }
      if (typeof i.content === "string") return [i.content];
      return [];
    });
    if (parts.length > 0) return parts.join("\n");
  }
  return null;
}

export async function callKieChatCompletions(input: {
  apiKey: string;
  url: string;
  userText: string;
  useWebSearchTool: boolean;
  /** e.g. `googleSearch` (Gemini) or `web_search` (GPT) — must match the model’s docs */
  searchToolName?: string;
  /** When set, KIE returns JSON matching the schema (then we still parse `message.content`). */
  responseFormat?: KieJsonSchemaFormat;
  timeoutMs: number;
}): Promise<
  | {
      ok: true;
      content: string;
      /** HTTP status from KIE’s response (usually 200 when `ok`). */
      upstreamHttpStatus: number;
      /** OpenAI-style completion id when KIE includes it (proof of real upstream call). */
      upstreamCompletionId?: string;
    }
  | { ok: false; status: number; message: string }
> {
  const body: KieChatRequest = {
    stream: false,
    messages: [
      {
        role: "user",
        content: [{ type: "text", text: input.userText }],
      },
    ],
  };

  if (input.responseFormat) {
    body.response_format = input.responseFormat;
  }

  if (input.useWebSearchTool) {
    const name = input.searchToolName?.trim() || "web_search";
    body.tools = [{ type: "function", function: { name } }];
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), input.timeoutMs);

  try {
    const { fetchWithBrightData } = await import("@/app/lib/brightdata/proxyFetch");
    const res = await fetchWithBrightData(input.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${input.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const rawText = await res.text();
    let json: unknown;
    try {
      json = JSON.parse(rawText) as unknown;
    } catch {
      return {
        ok: false,
        status: res.status || 500,
        message: "Invalid JSON from KIE",
      };
    }

    if (!res.ok) {
      const msg =
        typeof json === "object" &&
        json !== null &&
        "msg" in json &&
        typeof (json as { msg: unknown }).msg === "string"
          ? (json as { msg: string }).msg
          : typeof json === "object" &&
              json !== null &&
              "error" in json &&
              typeof (json as { error: { message?: string } }).error?.message === "string"
            ? (json as { error: { message: string } }).error.message
            : rawText.slice(0, 200);
      return { ok: false, status: res.status, message: msg };
    }

    const content = getAssistantTextFromPayload(json);
    if (!content) {
      console.error("[kieChat] assistant text missing", {
        completionId: extractKieCompletionId(json) ?? null,
        rootKeys: Object.keys((json as Record<string, unknown>) ?? {}),
        hasDataObject:
          !!json &&
          typeof json === "object" &&
          typeof (json as Record<string, unknown>).data === "object" &&
          (json as Record<string, unknown>).data !== null,
      });
      return { ok: false, status: 502, message: "No assistant message in KIE response" };
    }

    return {
      ok: true,
      content,
      upstreamHttpStatus: res.status,
      upstreamCompletionId: extractKieCompletionId(json),
    };
  } catch (e) {
    const aborted = e instanceof Error && e.name === "AbortError";
    return {
      ok: false,
      status: aborted ? 504 : 500,
      message: aborted
        ? "Please try again. Your search requires two queries."
        : "KIE request failed",
    };
  } finally {
    clearTimeout(timer);
  }
}
