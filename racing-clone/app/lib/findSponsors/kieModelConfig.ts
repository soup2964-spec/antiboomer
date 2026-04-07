/**
 * Find Sponsors calls exactly one KIE chat model (no runtime / env switching).
 * Endpoint matches KIE's Gemini 3.1 Pro chat API.
 */
export const KIE_FIND_SPONSORS_CHAT_URL =
  "https://api.kie.ai/gemini-3.1-pro/v1/chat/completions";

/**
 * When `KIE_USE_WEB_SEARCH` is enabled, Gemini on KIE expects `googleSearch`, not `web_search`.
 */
export const KIE_FIND_SPONSORS_SEARCH_TOOL_NAME = "googleSearch" as const;
