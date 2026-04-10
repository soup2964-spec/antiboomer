import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { resolveMx } from "node:dns/promises";

type DiscoverProvider = "google" | "microsoft" | "other";

type DiscoverResponse = {
  provider: DiscoverProvider;
  confidence: "high" | "medium" | "low";
  imap: { host: string; port: number; tls: boolean };
  smtp: { host: string; port: number; implicitSsl: boolean; starttls: boolean };
  authMode: "app_password" | "password";
  helpCta?: { label: string; url: string };
};

function classifyProvider(mxHosts: string[]): { provider: DiscoverProvider; confidence: DiscoverResponse["confidence"] } {
  const hosts = mxHosts.map((h) => h.toLowerCase());
  const hasGoogle = hosts.some(
    (h) =>
      h === "aspmx.l.google.com" ||
      h.endsWith(".google.com") ||
      h.includes(".googlemail.com"),
  );
  if (hasGoogle) return { provider: "google", confidence: "high" };

  const hasMicrosoft = hosts.some((h) => h.endsWith(".mail.protection.outlook.com"));
  if (hasMicrosoft) return { provider: "microsoft", confidence: "high" };

  return { provider: "other", confidence: hosts.length > 0 ? "medium" : "low" };
}

function buildResponse(provider: DiscoverProvider, domain: string, confidence: DiscoverResponse["confidence"]): DiscoverResponse {
  if (provider === "google") {
    return {
      provider,
      confidence,
      imap: { host: "imap.gmail.com", port: 993, tls: true },
      smtp: { host: "smtp.gmail.com", port: 587, implicitSsl: false, starttls: true },
      authMode: "app_password",
      helpCta: {
        label: "Generate Google App Password",
        url: "https://myaccount.google.com/apppasswords",
      },
    };
  }

  if (provider === "microsoft") {
    return {
      provider,
      confidence,
      imap: { host: "outlook.office365.com", port: 993, tls: true },
      smtp: { host: "smtp.office365.com", port: 587, implicitSsl: false, starttls: true },
      authMode: "app_password",
      helpCta: {
        label: "Open Microsoft Security Settings",
        url: "https://account.live.com/proofs/manage/additional",
      },
    };
  }

  const fallbackHost = `mail.${domain}`;
  return {
    provider,
    confidence,
    imap: { host: fallbackHost, port: 993, tls: true },
    smtp: { host: fallbackHost, port: 587, implicitSsl: false, starttls: true },
    authMode: "password",
  };
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
  }

  const domain = email.split("@")[1]?.trim().toLowerCase();
  if (!domain) {
    return NextResponse.json({ error: "Email domain is required" }, { status: 400 });
  }

  let mxHosts: string[] = [];
  try {
    const records = await resolveMx(domain);
    mxHosts = records
      .sort((a, b) => a.priority - b.priority)
      .map((r) => r.exchange.trim().toLowerCase())
      .filter(Boolean);
  } catch {
    mxHosts = [];
  }

  const { provider, confidence } = classifyProvider(mxHosts);
  const discovery = buildResponse(provider, domain, confidence);

  return NextResponse.json(discovery);
}
