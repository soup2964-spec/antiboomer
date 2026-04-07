/**
 * Asks KIE (Gemini-style) to return JSON matching our Find Sponsors table columns.
 * See KIE docs: `response_format` with `json_schema` on chat completions.
 */
export const FIND_SPONSORS_RESPONSE_FORMAT = {
  type: "json_schema" as const,
  json_schema: {
    name: "find_sponsor_leads",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        leads: {
          type: "array",
          maxItems: 30,
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              name: {
                type: "string",
                description:
                  "Owner/principal when well-supported by public sources; otherwise a short outreach label e.g. General contact",
              },
              title: { type: "string", description: "Role e.g. Owner, GM, or General inquiry" },
              company: { type: "string", description: "Business name" },
              domain: {
                type: "string",
                description: "Real operational hostname only, e.g. example.com",
              },
              email: {
                type: "string",
                minLength: 1,
                description:
                  "Non-empty published email from site-limited web search on this domain; every lead must have one",
              },
            },
            required: ["name", "title", "company", "domain", "email"],
          },
        },
      },
      required: ["leads"],
    },
  },
};
