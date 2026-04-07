import type { LeadRow } from "@/app/types/emailList";
import { normalizeLeadsArray } from "@/app/lib/findSponsors/leadsFromJson";

function stripMarkdownFence(raw: string): string {
  const t = raw.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)```$/im.exec(t);
  if (fence) return fence[1].trim();
  return t;
}

function extractJsonObject(text: string): Record<string, unknown> | null {
  const cleaned = stripMarkdownFence(text);
  try {
    const parsed: unknown = JSON.parse(cleaned);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        const parsed: unknown = JSON.parse(cleaned.slice(start, end + 1));
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed as Record<string, unknown>;
        }
      } catch {
        /* ignore */
      }
    }
  }
  return null;
}

/** Parse assistant message text into validated `LeadRow[]` for the API response. */
export function parseLeadsFromAssistantContent(content: string): LeadRow[] {
  const obj = extractJsonObject(content);
  if (!obj) return [];
  return normalizeLeadsArray(obj.leads);
}
