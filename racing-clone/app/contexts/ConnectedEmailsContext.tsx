"use client";

import { useAuth } from "@clerk/nextjs";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ConnectedAccount = {
  id: string;
  email: string;
  provider: "google" | "microsoft" | "imap";
  /** Present when saved via IMAP/SMTP verification API */
  verified?: boolean;
  /** Postal address for CAN-SPAM footer on outbound mail */
  physicalAddress?: string;
  /** Gradual daily send ramp for this mailbox (reduces cold-volume spam risk). */
  warmupEnabled?: boolean;
  warmupStartedAt?: string | null;
  imapHost?: string;
  imapPort?: number;
  imapSecure?: boolean;
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
};

/** Connect flow is IMAP/SMTP only — hosts and ports are required. */
export type ConnectImapPayload = {
  email: string;
  appPassword: string;
  providerHint?: "google" | "microsoft" | "other";
  imapHost: string;
  imapPort: number;
  imapSecure: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
};

export type DiscoveredEmailConfig = {
  provider: "google" | "microsoft" | "other";
  confidence: "high" | "medium" | "low";
  imap: { host: string; port: number; tls: boolean };
  smtp: { host: string; port: number; implicitSsl: boolean; starttls: boolean };
  authMode: "app_password" | "password";
  helpCta?: { label: string; url: string };
};

type ConnectedEmailsContextValue = {
  accounts: ConnectedAccount[];
  ready: boolean;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  connectImapAccount: (
    payload: ConnectImapPayload,
  ) => Promise<{ ok: true; connection: ConnectedAccount } | { ok: false; error: string }>;
  discoverEmailConfig: (
    email: string,
  ) => Promise<{ ok: true; config: DiscoveredEmailConfig } | { ok: false; error: string }>;
  updatePhysicalAddress: (
    id: string,
    physicalAddress: string | null,
  ) => Promise<{ ok: true; connection: ConnectedAccount } | { ok: false; error: string }>;
  updateWarmup: (
    id: string,
    warmupEnabled: boolean,
  ) => Promise<{ ok: true; connection: ConnectedAccount } | { ok: false; error: string }>;
  removeAccount: (id: string) => Promise<void>;
};

const ConnectedEmailsContext = createContext<ConnectedEmailsContextValue | null>(null);

function parseAccountsJson(data: unknown): ConnectedAccount[] {
  if (!data || typeof data !== "object" || !("connections" in data)) return [];
  const raw = (data as { connections: unknown }).connections;
  if (!Array.isArray(raw)) return [];
  const out: ConnectedAccount[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    if (typeof o.id !== "string" || typeof o.email !== "string") continue;
    const provider = o.provider;
    if (provider !== "google" && provider !== "microsoft" && provider !== "imap") continue;
    out.push({
      id: o.id,
      email: o.email,
      provider,
      verified: o.verified === true,
      ...(typeof o.physicalAddress === "string" && o.physicalAddress.trim()
        ? { physicalAddress: o.physicalAddress.trim() }
        : {}),
      ...(typeof o.imapHost === "string" ? { imapHost: o.imapHost } : {}),
      ...(typeof o.imapPort === "number" ? { imapPort: o.imapPort } : {}),
      ...(typeof o.imapSecure === "boolean" ? { imapSecure: o.imapSecure } : {}),
      ...(typeof o.smtpHost === "string" ? { smtpHost: o.smtpHost } : {}),
      ...(typeof o.smtpPort === "number" ? { smtpPort: o.smtpPort } : {}),
      ...(typeof o.smtpSecure === "boolean" ? { smtpSecure: o.smtpSecure } : {}),
      ...(o.warmupEnabled === true ? { warmupEnabled: true as const } : { warmupEnabled: false as const }),
      ...(typeof o.warmupStartedAt === "string" ? { warmupStartedAt: o.warmupStartedAt } : {}),
    });
  }
  return out;
}

export function ConnectedEmailsProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isSignedIn || !userId) {
      setAccounts([]);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/me/email-connections", { method: "GET", credentials: "include" });
      const data: unknown = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          typeof data === "object" && data && "error" in data && typeof (data as { error: unknown }).error === "string"
            ? (data as { error: string }).error
            : "Could not load email connections";
        setError(msg);
        setAccounts([]);
        return;
      }
      setAccounts(parseAccountsJson(data));
    } catch {
      setError("Network error loading connections");
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  }, [isSignedIn, userId]);

  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;
    (async () => {
      if (!isSignedIn) {
        setAccounts([]);
        setReady(true);
        setError(null);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/me/email-connections", { method: "GET", credentials: "include" });
        const data: unknown = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          const msg =
            typeof data === "object" && data && "error" in data && typeof (data as { error: unknown }).error === "string"
              ? (data as { error: string }).error
              : "Could not load email connections";
          setError(msg);
          setAccounts([]);
        } else {
          setAccounts(parseAccountsJson(data));
        }
      } catch {
        if (!cancelled) {
          setError("Network error loading connections");
          setAccounts([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, userId]);

  const connectImapAccount = useCallback(
    async (
      payload: ConnectImapPayload,
    ): Promise<{ ok: true; connection: ConnectedAccount } | { ok: false; error: string }> => {
      if (!isSignedIn || !userId) {
        return { ok: false, error: "Sign in to connect an inbox." };
      }
      try {
        const res = await fetch("/api/me/email-connections", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data: unknown = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg =
            typeof data === "object" && data && "error" in data && typeof (data as { error: unknown }).error === "string"
              ? (data as { error: string }).error
              : "Could not save connection";
          return { ok: false, error: msg };
        }
        const rawConn =
          typeof data === "object" && data && "connection" in data
            ? (data as { connection: unknown }).connection
            : null;
        const conn = rawConn ? parseAccountsJson({ connections: [rawConn] })[0] : undefined;
        if (!conn) {
          await refresh();
          return { ok: false, error: "Could not read saved connection" };
        }
        setAccounts((prev) => {
          const emailKey = conn.email.toLowerCase();
          return [
            conn,
            ...prev.filter((a) => a.id !== conn.id && a.email.toLowerCase() !== emailKey),
          ];
        });
        void refresh();
        return { ok: true, connection: conn };
      } catch {
        return { ok: false, error: "Network error" };
      }
    },
    [isSignedIn, userId, refresh],
  );

  const discoverEmailConfig = useCallback(
    async (
      email: string,
    ): Promise<{ ok: true; config: DiscoveredEmailConfig } | { ok: false; error: string }> => {
      if (!isSignedIn || !userId) {
        return { ok: false, error: "Sign in to connect an inbox." };
      }
      try {
        const res = await fetch("/api/me/email-connections/discover", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data: unknown = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg =
            typeof data === "object" && data && "error" in data && typeof (data as { error: unknown }).error === "string"
              ? (data as { error: string }).error
              : "Could not detect provider settings";
          return { ok: false, error: msg };
        }
        if (!data || typeof data !== "object") {
          return { ok: false, error: "Invalid provider discovery response" };
        }
        const d = data as Record<string, unknown>;
        const provider = d.provider;
        const confidence = d.confidence;
        const imap = d.imap;
        const smtp = d.smtp;
        const authMode = d.authMode;
        if (
          (provider !== "google" && provider !== "microsoft" && provider !== "other") ||
          (confidence !== "high" && confidence !== "medium" && confidence !== "low") ||
          authMode !== "app_password" && authMode !== "password" ||
          !imap || typeof imap !== "object" ||
          !smtp || typeof smtp !== "object"
        ) {
          return { ok: false, error: "Invalid provider discovery response" };
        }
        const i = imap as Record<string, unknown>;
        const s = smtp as Record<string, unknown>;
        if (
          typeof i.host !== "string" ||
          typeof i.port !== "number" ||
          typeof i.tls !== "boolean" ||
          typeof s.host !== "string" ||
          typeof s.port !== "number" ||
          typeof s.implicitSsl !== "boolean" ||
          typeof s.starttls !== "boolean"
        ) {
          return { ok: false, error: "Invalid provider discovery response" };
        }
        const config: DiscoveredEmailConfig = {
          provider,
          confidence,
          imap: { host: i.host, port: i.port, tls: i.tls },
          smtp: { host: s.host, port: s.port, implicitSsl: s.implicitSsl, starttls: s.starttls },
          authMode,
          ...(d.helpCta && typeof d.helpCta === "object"
            ? {
                helpCta:
                  typeof (d.helpCta as Record<string, unknown>).label === "string" &&
                  typeof (d.helpCta as Record<string, unknown>).url === "string"
                    ? {
                        label: (d.helpCta as Record<string, string>).label,
                        url: (d.helpCta as Record<string, string>).url,
                      }
                    : undefined,
              }
            : {}),
        };
        return { ok: true, config };
      } catch {
        return { ok: false, error: "Network error" };
      }
    },
    [isSignedIn, userId],
  );

  const updatePhysicalAddress = useCallback(
    async (
      id: string,
      physicalAddress: string | null,
    ): Promise<{ ok: true; connection: ConnectedAccount } | { ok: false; error: string }> => {
      if (!isSignedIn || !userId) {
        return { ok: false, error: "Sign in first." };
      }
      try {
        const res = await fetch(`/api/me/email-connections/${encodeURIComponent(id)}`, {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ physicalAddress }),
        });
        const data: unknown = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg =
            typeof data === "object" && data && "error" in data && typeof (data as { error: unknown }).error === "string"
              ? (data as { error: string }).error
              : "Could not update address";
          return { ok: false, error: msg };
        }
        const conn =
          typeof data === "object" && data && "connection" in data
            ? parseAccountsJson({ connections: [(data as { connection: unknown }).connection] })[0]
            : undefined;
        if (!conn) {
          await refresh();
          return { ok: false, error: "Could not read updated connection" };
        }
        setAccounts((prev) => prev.map((a) => (a.id === conn.id ? conn : a)));
        await refresh();
        return { ok: true, connection: conn };
      } catch {
        return { ok: false, error: "Network error" };
      }
    },
    [isSignedIn, userId, refresh],
  );

  const updateWarmup = useCallback(
    async (
      id: string,
      warmupEnabled: boolean,
    ): Promise<{ ok: true; connection: ConnectedAccount } | { ok: false; error: string }> => {
      if (!isSignedIn || !userId) {
        return { ok: false, error: "Sign in first." };
      }
      try {
        const res = await fetch(`/api/me/email-connections/${encodeURIComponent(id)}`, {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ warmupEnabled }),
        });
        const data: unknown = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg =
            typeof data === "object" && data && "error" in data && typeof (data as { error: unknown }).error === "string"
              ? (data as { error: string }).error
              : "Could not update warmup";
          return { ok: false, error: msg };
        }
        const conn =
          typeof data === "object" && data && "connection" in data
            ? parseAccountsJson({ connections: [(data as { connection: unknown }).connection] })[0]
            : undefined;
        if (!conn) {
          await refresh();
          return { ok: false, error: "Could not read updated connection" };
        }
        setAccounts((prev) => prev.map((a) => (a.id === conn.id ? conn : a)));
        await refresh();
        return { ok: true, connection: conn };
      } catch {
        return { ok: false, error: "Network error" };
      }
    },
    [isSignedIn, userId, refresh],
  );

  const removeAccount = useCallback(
    async (id: string) => {
      if (!isSignedIn || !userId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/me/email-connections/${encodeURIComponent(id)}`, {
          method: "DELETE",
          credentials: "include",
        });
        if (!res.ok) {
          const data: unknown = await res.json().catch(() => ({}));
          const msg =
            typeof data === "object" && data && "error" in data && typeof (data as { error: unknown }).error === "string"
              ? (data as { error: string }).error
              : "Could not remove connection";
          setError(msg);
          return;
        }
        setAccounts((prev) => prev.filter((a) => a.id !== id));
      } catch {
        setError("Network error removing connection");
      } finally {
        setLoading(false);
      }
    },
    [isSignedIn, userId],
  );

  const value = useMemo(
    () => ({
      accounts,
      ready,
      loading,
      error,
      refresh,
      connectImapAccount,
      discoverEmailConfig,
      updatePhysicalAddress,
      updateWarmup,
      removeAccount,
    }),
    [
      accounts,
      ready,
      loading,
      error,
      refresh,
      connectImapAccount,
      discoverEmailConfig,
      updatePhysicalAddress,
      updateWarmup,
      removeAccount,
    ],
  );

  return (
    <ConnectedEmailsContext.Provider value={value}>{children}</ConnectedEmailsContext.Provider>
  );
}

export function useConnectedEmails() {
  const ctx = useContext(ConnectedEmailsContext);
  if (!ctx) {
    throw new Error("useConnectedEmails must be used within ConnectedEmailsProvider");
  }
  return ctx;
}
