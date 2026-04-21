"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, MessageCircle } from "lucide-react";
import { useConnectedEmails } from "@/app/contexts/ConnectedEmailsContext";

type PeerEnrollment = {
  connectionId: string;
  enabled: boolean;
  lastPingAt: string | null;
  senderEmail: string;
};

export function WarmupPeerClient() {
  const { accounts, ready, loading: ctxLoading } = useConnectedEmails();
  const [peerAvailable, setPeerAvailable] = useState(false);
  const [enrollments, setEnrollments] = useState<PeerEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/me/warmup-peer", { credentials: "include" });
      const data: unknown = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          typeof data === "object" && data && "error" in data && typeof (data as { error: unknown }).error === "string"
            ? (data as { error: string }).error
            : "Could not load peer warmup";
        setError(msg);
        return;
      }
      const d = data as { available?: boolean; enrollments?: PeerEnrollment[]; hint?: string };
      setPeerAvailable(d.available === true);
      setEnrollments(Array.isArray(d.enrollments) ? d.enrollments : []);
      setHint(typeof d.hint === "string" ? d.hint : null);
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const enrollmentByConn = new Map(enrollments.map((e) => [e.connectionId, e]));

  const setPeer = async (connectionId: string, enabled: boolean) => {
    setBusyId(connectionId);
    setError(null);
    try {
      const res = await fetch("/api/me/warmup-peer", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionId, enabled }),
      });
      const data: unknown = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          typeof data === "object" && data && "error" in data && typeof (data as { error: unknown }).error === "string"
            ? (data as { error: string }).error
            : "Could not update";
        setError(msg);
        return;
      }
      await refresh();
    } catch {
      setError("Network error");
    } finally {
      setBusyId(null);
    }
  };

  if (!ready || ctxLoading || loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-base-content/60 py-4">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        Loading peer warmup…
      </div>
    );
  }

  if (!peerAvailable) {
    return (
      <div className="rounded-xl border border-base-300 bg-base-200/40 px-4 py-4 text-sm text-base-content/70">
        <p className="font-medium text-base-content mb-1">Peer warmup pool (server)</p>
        <p>
          This environment does not have a warmup partner mailbox configured. Add{" "}
          <code className="text-xs bg-base-200 px-1 rounded">WARMUP_PEER_EMAIL</code> and{" "}
          <code className="text-xs bg-base-200 px-1 rounded">WARMUP_PEER_EMAIL_PASSWORD</code>{" "}
          (and optional IMAP/SMTP overrides) to your host, run migration{" "}
          <code className="text-xs bg-base-200 px-1 rounded">010_warmup_peer_network.sql</code>, then schedule{" "}
          <code className="text-xs bg-base-200 px-1 rounded">GET /api/internal/warmup-peer-process</code> with your
          cron secret.
        </p>
        {hint ? <p className="text-xs text-warning mt-2">{hint}</p> : null}
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <p className="text-sm text-base-content/60">
        Connect a sending mailbox under{" "}
        <a href="/dashboard/connections" className="link link-primary">
          Connected Emails
        </a>{" "}
        first, then enable peer warmup for it here.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {error ? (
        <div className="alert alert-warning text-sm">
          <span>{error}</span>
        </div>
      ) : null}
      <p className="text-sm text-base-content/75">
        When enabled, this mailbox periodically sends a small handshake to the Sponsorfi partner inbox. A scheduled job
        signs into that partner account, marks messages as read, stars them, replies once per thread, and moves
        matching mail out of spam when present. You must configure the partner mailbox and cron on the server.
      </p>
      <ul className="space-y-2" aria-label="Peer warmup per mailbox">
        {accounts.map((a) => {
          const en = enrollmentByConn.get(a.id);
          const enabled = en?.enabled === true;
          return (
            <li
              key={a.id}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-base-300 bg-base-100/80 px-3 py-2"
            >
              <span className="text-sm font-medium text-base-content truncate min-w-0 flex-1">{a.email}</span>
              <label className="label cursor-pointer gap-2 py-0 min-h-0 shrink-0">
                <input
                  type="checkbox"
                  className="toggle toggle-sm toggle-primary"
                  checked={enabled}
                  disabled={busyId === a.id}
                  onChange={(e) => void setPeer(a.id, e.target.checked)}
                  aria-label={`Peer warmup for ${a.email}`}
                />
                <span className="label-text text-xs text-base-content/70">Peer pool</span>
              </label>
              {enabled && en?.lastPingAt ? (
                <span className="text-[10px] text-base-content/45 font-mono whitespace-nowrap">
                  Last ping: {new Date(en.lastPingAt).toLocaleString()}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
      <div className="flex items-start gap-2 text-xs text-base-content/50">
        <MessageCircle className="size-3.5 shrink-0 mt-0.5" aria-hidden />
        <span>
          Use the same auth headers as outreach dispatch for <code className="bg-base-200 px-0.5 rounded">GET /api/internal/warmup-peer-process</code> (see{" "}
          <code className="bg-base-200 px-0.5 rounded">docs/cron-job-org.md</code>).
        </span>
      </div>
    </div>
  );
}
