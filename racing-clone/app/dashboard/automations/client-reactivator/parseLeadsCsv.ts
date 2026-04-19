/** Browser-only CSV parse (no deps). Handles quoted fields with commas. */

export type ParsedLead = {
  id: string;
  name: string;
  phone: string;
};

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let i = 0;
  let inQuotes = false;

  const pushField = () => {
    row.push(field);
    field = "";
  };
  const pushRow = () => {
    if (row.length > 1 || (row.length === 1 && row[0].trim().length > 0)) {
      rows.push(row);
    }
    row = [];
  };

  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += c;
      i += 1;
      continue;
    }
    if (c === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (c === ",") {
      pushField();
      i += 1;
      continue;
    }
    if (c === "\n") {
      pushField();
      pushRow();
      i += 1;
      continue;
    }
    if (c === "\r") {
      i += 1;
      continue;
    }
    field += c;
    i += 1;
  }
  pushField();
  if (row.length) pushRow();

  return rows;
}

function findColumnIndex(headers: string[], pattern: RegExp): number {
  return headers.findIndex((h) => pattern.test(h.trim()));
}

export function parseLeadsFromCsv(text: string): { leads: ParsedLead[]; error?: string } {
  const trimmed = text.replace(/^\uFEFF/, "").trim();
  if (!trimmed) {
    return { leads: [], error: "File is empty." };
  }

  const rows = parseCsvRows(trimmed);
  if (rows.length < 2) {
    return { leads: [], error: "Need a header row and at least one data row." };
  }

  const headers = rows[0].map((h) => h.trim());
  let nameIdx = findColumnIndex(headers, /^(full\s*name|first\s*name|name|customer|contact)$/i);
  if (nameIdx < 0) {
    nameIdx = findColumnIndex(headers, /name/i);
  }
  let phoneIdx = findColumnIndex(headers, /phone|mobile|cell|tel|sms/i);

  if (nameIdx < 0 && phoneIdx < 0 && headers.length >= 2) {
    nameIdx = 0;
    phoneIdx = 1;
  } else if (nameIdx < 0 && phoneIdx >= 0) {
    nameIdx = headers.findIndex((_, i) => i !== phoneIdx);
  } else if (phoneIdx < 0 && nameIdx >= 0) {
    phoneIdx = headers.findIndex((_, i) => i !== nameIdx);
  }

  if (nameIdx < 0 || phoneIdx < 0 || nameIdx === phoneIdx) {
    return {
      leads: [],
      error:
        "Could not find Name and Phone columns. Use headers like Name, Phone (or First name / Mobile).",
    };
  }

  const leads: ParsedLead[] = [];
  for (let r = 1; r < rows.length; r++) {
    const cells = rows[r];
    const name = (cells[nameIdx] ?? "").trim();
    const phone = (cells[phoneIdx] ?? "").trim();
    if (!name && !phone) continue;
    if (!phone) continue;
    leads.push({
      id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `lead-${r}-${Date.now()}`,
      name: name || "there",
      phone,
    });
  }

  if (leads.length === 0) {
    return { leads: [], error: "No rows with a phone number were found." };
  }

  return { leads };
}

export function normalizePhoneForSms(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 0) return "";
  if (digits.length === 10) {
    return `+1${digits}`;
  }
  if (digits.length === 11 && digits.startsWith("1")) {
    return `+${digits}`;
  }
  return `+${digits}`;
}

export function applyNameTemplate(template: string, name: string): string {
  return template.replace(/\[Name\]/gi, name);
}

export function buildSmsHref(phoneRaw: string, body: string): string {
  const tel = normalizePhoneForSms(phoneRaw);
  if (!tel) return "#";
  return `sms:${tel}?body=${encodeURIComponent(body)}`;
}
