"use client";

import { useUser } from "@clerk/nextjs";
import { useCallback, useId, useRef, useState } from "react";
import { CheckCircle2, Loader2, Mail, MapPin, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import {
  useConnectedEmails,
  type ConnectedAccount,
  type ConnectImapPayload,
  type DiscoveredEmailConfig,
} from "@/app/contexts/ConnectedEmailsContext";
import { clerkPrimaryEmail } from "@/app/lib/clerkUserDisplay";

function providerLabel(_p: ConnectedAccount["provider"]) {
  return "IMAP / SMTP";
}

function serverSummary(a: ConnectedAccount): string | null {
  if (
    typeof a.imapHost === "string" &&
    typeof a.imapPort === "number" &&
    typeof a.smtpHost === "string" &&
    typeof a.smtpPort === "number"
  ) {
    return `IMAP ${a.imapHost}:${a.imapPort}${a.imapSecure === false ? " (no TLS)" : ""} · SMTP ${a.smtpHost}:${a.smtpPort}${a.smtpSecure ? " (SSL)" : ""}`;
  }
  return null;
}

const PORT_MIN = 1;
const PORT_MAX = 65535;

function isValidPort(n: number): boolean {
  return Number.isInteger(n) && n >= PORT_MIN && n <= PORT_MAX;
}

export default function ConnectedEmailsDashboard() {
  const { user, isLoaded: userLoaded } = useUser();
  const {
    accounts,
    connectImapAccount,
    discoverEmailConfig,
    updatePhysicalAddress,
    updateWarmup,
    removeAccount,
    loading,
    error,
    ready,
  } = useConnectedEmails();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const addressDialogRef = useRef<HTMLDialogElement>(null);
  const formId = useId();
  const addressFormId = useId();
  const connectModalDescId = useId();
  const [email, setEmail] = useState("");
  const [appPassword, setAppPassword] = useState("");
  const [imapHost, setImapHost] = useState("");
  const [imapPort, setImapPort] = useState("993");
  const [imapSecure, setImapSecure] = useState(true);
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState("587");
  const [smtpSecure, setSmtpSecure] = useState(false);
  const [providerHint, setProviderHint] = useState<"google" | "microsoft" | "other">("other");
  const [discoveredConfig, setDiscoveredConfig] = useState<DiscoveredEmailConfig | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [connectStep, setConnectStep] = useState<1 | 2>(1);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [addressTargetId, setAddressTargetId] = useState<string | null>(null);
  const [addressDraft, setAddressDraft] = useState("");
  const [addressBusy, setAddressBusy] = useState(false);
  const [addressError, setAddressError] = useState("");
  const [warmupBusyId, setWarmupBusyId] = useState<string | null>(null);
  const [warmupErr, setWarmupErr] = useState<string | null>(null);

  const openModal = useCallback(() => {
    dialogRef.current?.showModal();
  }, []);

  const openAddressDialog = useCallback((connectionId: string, initialAddress?: string) => {
    setAddressTargetId(connectionId);
    setAddressDraft(initialAddress ?? "");
    setAddressError("");
    setAddressBusy(false);
    addressDialogRef.current?.showModal();
  }, []);

  const closeAddressDialog = useCallback(() => {
    addressDialogRef.current?.close();
    setAddressTargetId(null);
    setAddressDraft("");
    setAddressError("");
    setAddressBusy(false);
  }, []);

  const closeModal = useCallback(() => {
    dialogRef.current?.close();
    setEmail("");
    setAppPassword("");
    setImapHost("");
    setImapPort("993");
    setImapSecure(true);
    setSmtpHost("");
    setSmtpPort("587");
    setSmtpSecure(false);
    setProviderHint("other");
    setDiscoveredConfig(null);
    setDetecting(false);
    setConnectStep(1);
    setFormError("");
    setSubmitting(false);
  }, []);

  const handleDetectProvider = useCallback(async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setFormError("Enter a valid email address.");
      return;
    }
    const signInEmail = userLoaded ? clerkPrimaryEmail(user).trim().toLowerCase() : "";
    if (signInEmail && trimmed === signInEmail) {
      setFormError(
        "Use a different address than your Sponsorfi sign-in email. Connect the mailbox you send outreach from (not your login).",
      );
      return;
    }
    setDetecting(true);
    setFormError("");
    const discovered = await discoverEmailConfig(trimmed);
    setDetecting(false);
    if (!discovered.ok) {
      setFormError(discovered.error);
      return;
    }
    const cfg = discovered.config;
    setProviderHint(cfg.provider);
    setDiscoveredConfig(cfg);
    setImapHost(cfg.imap.host);
    setImapPort(String(cfg.imap.port));
    setImapSecure(cfg.imap.tls);
    setSmtpHost(cfg.smtp.host);
    setSmtpPort(String(cfg.smtp.port));
    setSmtpSecure(cfg.smtp.implicitSsl);
    setConnectStep(2);
  }, [email, userLoaded, user, discoverEmailConfig]);

  const handleConnect = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = email.trim().toLowerCase();
      if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        setFormError("Enter a valid email address.");
        return;
      }
      const signInEmail = userLoaded ? clerkPrimaryEmail(user).trim().toLowerCase() : "";
      if (signInEmail && trimmed === signInEmail) {
        setFormError(
          "Use a different address than your Sponsorfi sign-in email. Connect the mailbox you send outreach from (not your login).",
        );
        return;
      }
      if (!appPassword.trim()) {
        setFormError(
          "Enter the password your mail host expects (often an app-specific password, not your normal login).",
        );
        return;
      }

      const imapP = parseInt(imapPort, 10);
      const smtpP = parseInt(smtpPort, 10);
      if (!imapHost.trim() || !smtpHost.trim() || !Number.isFinite(imapP) || !Number.isFinite(smtpP)) {
        setFormError("Fill in IMAP/SMTP host names and numeric ports.");
        return;
      }
      if (!isValidPort(imapP) || !isValidPort(smtpP)) {
        setFormError(`Ports must be whole numbers between ${PORT_MIN} and ${PORT_MAX}.`);
        return;
      }

      const payload: ConnectImapPayload = {
        email: trimmed,
        appPassword: appPassword.trim(),
        providerHint,
        imapHost: imapHost.trim(),
        imapPort: imapP,
        imapSecure,
        smtpHost: smtpHost.trim(),
        smtpPort: smtpP,
        smtpSecure,
      };

      setFormError("");
      setSubmitting(true);
      const result = await connectImapAccount(payload);
      setSubmitting(false);

      if (!result.ok) {
        setFormError(result.error);
        return;
      }
      closeModal();
      openAddressDialog(result.connection.id, result.connection.physicalAddress);
    },
    [
      email,
      appPassword,
      imapHost,
      imapPort,
      imapSecure,
      smtpHost,
      smtpPort,
      smtpSecure,
      providerHint,
      connectImapAccount,
      closeModal,
      openAddressDialog,
      user,
      userLoaded,
    ],
  );

  const savePhysicalAddress = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!addressTargetId) return;
      const trimmed = addressDraft.trim();
      if (!trimmed) {
        setAddressError("Enter a valid postal address (street, city, state, ZIP), or skip for now.");
        return;
      }
      setAddressError("");
      setAddressBusy(true);
      const r = await updatePhysicalAddress(addressTargetId, trimmed);
      setAddressBusy(false);
      if (!r.ok) {
        setAddressError(r.error);
        return;
      }
      closeAddressDialog();
    },
    [addressTargetId, addressDraft, updatePhysicalAddress, closeAddressDialog],
  );

  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="w-full max-w-2xl flex flex-col gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">
              Connected Emails
            </h1>
            <p className="text-sm text-base-content/60 mt-1 max-w-xl">
              Connect a <strong className="font-medium text-base-content/75">separate mailbox</strong> you use
              for sponsor outreach (IMAP + SMTP). It must{" "}
              <strong className="font-medium text-base-content/75">not</strong> be the same address as your
              Sponsorfi sign-in email — that login is only for your account; sending should use a dedicated
              inbox. We verify both protocols before saving. Credentials are stored encrypted and scoped to{" "}
              <strong className="font-medium text-base-content/80">your signed-in account</strong>
              — only you can load or remove them. New mailboxes start with{" "}
              <strong className="font-medium text-base-content/75">sender warmup</strong> on (gradual daily send
              ramp). See{" "}
              <a href="/dashboard/deliverability" className="link link-primary font-medium">
                Deliverability
              </a>{" "}
              for how this differs from peer-network warmup tools.
            </p>
            {userLoaded && user?.primaryEmailAddress?.emailAddress ? (
              <p className="text-xs text-base-content/45 mt-2">
                Your sign-in email (do <span className="font-medium text-base-content/55">not</span> connect this
                one):{" "}
                <span className="font-mono text-base-content/55">
                  {user.primaryEmailAddress.emailAddress}
                </span>
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={openModal}
            className="btn btn-primary gap-2 shrink-0"
            disabled={!ready || loading}
          >
            {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Plus className="size-4" aria-hidden />}
            Connect email
          </button>
        </div>

        {error || warmupErr ? (
          <div className="alert alert-warning text-sm">
            <span>{error ?? warmupErr}</span>
          </div>
        ) : null}

        {accounts.length === 0 ? (
          <div
            className="rounded-xl border border-dashed border-base-300 bg-base-200/30 px-6 py-14 text-center"
            aria-live="polite"
          >
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-base-200 text-base-content/50 mb-4">
              <Mail className="size-6" aria-hidden />
            </div>
            <p className="text-sm font-medium text-base-content">No emails connected yet</p>
            <p className="text-sm text-base-content/55 mt-1 max-w-sm mx-auto">
              Use <strong className="font-medium text-base-content/70">Connect email</strong> with a{" "}
              <strong className="font-medium text-base-content/70">different</strong> address than your Sponsorfi
              login — your outreach mailbox&rsquo;s IMAP and SMTP settings and the credentials your provider
              supplies.
            </p>
          </div>
        ) : (
          <ul className="space-y-2" aria-label="Connected email accounts">
            {accounts.map((a) => {
              const summary = serverSummary(a);
              return (
              <li
                key={a.id}
                className="flex items-center gap-3 rounded-xl border border-base-300 bg-base-100 px-4 py-3 shadow-sm"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Mail className="size-5" aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-base-content truncate">{a.email}</p>
                  {summary ? (
                    <p className="text-[11px] text-base-content/40 font-mono truncate mt-0.5" title={summary}>
                      {summary}
                    </p>
                  ) : null}
                  <p className="text-xs text-base-content/50 flex flex-wrap items-center gap-1.5 mt-0.5">
                    <span>{providerLabel(a.provider)}</span>
                    {a.verified ? (
                      <span className="inline-flex items-center gap-0.5 text-success">
                        <CheckCircle2 className="size-3.5" aria-hidden />
                        Verified
                      </span>
                    ) : null}
                    {a.physicalAddress ? (
                      <span className="text-success/90">· Address on file</span>
                    ) : (
                      <span className="text-warning/90">· Add postal address</span>
                    )}
                    {a.warmupEnabled === true ? (
                      <span className="inline-flex items-center gap-0.5 text-primary/90">
                        · <ShieldCheck className="size-3" aria-hidden />
                        Warmup on
                      </span>
                    ) : (
                      <span className="text-base-content/40">· Warmup off</span>
                    )}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label className="label cursor-pointer justify-start gap-2 py-0 min-h-0">
                      <input
                        type="checkbox"
                        className="toggle toggle-sm toggle-primary"
                        checked={a.warmupEnabled === true}
                        disabled={loading || warmupBusyId === a.id}
                        onChange={(e) => {
                          void (async () => {
                            setWarmupBusyId(a.id);
                            setWarmupErr(null);
                            const r = await updateWarmup(a.id, e.target.checked);
                            setWarmupBusyId(null);
                            if (!r.ok) setWarmupErr(r.error);
                          })();
                        }}
                        aria-label={`Sender warmup for ${a.email}`}
                      />
                      <span className="label-text text-xs text-base-content/70">Sender warmup (ramp)</span>
                    </label>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openAddressDialog(a.id, a.physicalAddress)}
                  className="btn btn-ghost btn-sm gap-1 text-base-content/70 shrink-0"
                  disabled={loading}
                  title="CAN-SPAM postal address for outgoing mail"
                >
                  <MapPin className="size-4" aria-hidden />
                  Address
                </button>
                <button
                  type="button"
                  onClick={() => void removeAccount(a.id)}
                  className="btn btn-ghost btn-sm btn-square text-base-content/50 hover:text-error"
                  disabled={loading}
                  aria-label={`Remove ${a.email}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            );
            })}
          </ul>
        )}
      </div>

      <dialog ref={dialogRef} className="modal" onClose={closeModal} aria-labelledby={`${formId}-title`}>
        <div className="modal-box max-w-lg max-h-[90vh] min-w-0 overflow-y-auto overflow-x-hidden">
          <div className="flex items-start justify-between gap-4">
            <h2 id={`${formId}-title`} className="font-semibold text-lg text-base-content" aria-describedby={connectModalDescId}>
              Connect via IMAP &amp; SMTP
            </h2>
            <button
              type="button"
              onClick={closeModal}
              className="btn btn-sm btn-circle btn-ghost text-base-content/60 -mt-1 -mr-1"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>
          <p id={connectModalDescId} className="text-sm text-base-content/60 mt-1 mb-4">
            Enter the outreach mailbox email first. We auto-detect your provider and prefill IMAP/SMTP
            settings in the background, then you only add the password and verify.
          </p>

          <form id={formId} onSubmit={handleConnect} className="space-y-4">
            <div className="form-control w-full min-w-0">
              <label className="label py-1" htmlFor={`${formId}-email`}>
                <span className="label-text text-sm font-medium">Email address</span>
              </label>
              <input
                id={`${formId}-email`}
                type="email"
                autoComplete="username"
                required
                placeholder="you@company.com"
                className="input input-bordered w-full min-w-0"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (connectStep !== 1) {
                    setConnectStep(1);
                    setDiscoveredConfig(null);
                  }
                  setFormError("");
                }}
                disabled={submitting || detecting}
              />
              <p className="mt-1 max-w-full break-words text-[0.6875rem] leading-snug text-base-content/50 sm:text-xs">
                Must differ from your Sponsorfi login email — connect your outreach / sending mailbox only.
              </p>
            </div>

            {connectStep === 1 ? (
              <div className="rounded-lg border border-base-300 bg-base-200/40 p-3">
                <p className="text-xs text-base-content/65 mb-2">
                  We detect your email provider from MX records and auto-fill technical settings.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm gap-2"
                  onClick={() => void handleDetectProvider()}
                  disabled={detecting || submitting}
                >
                  {detecting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                      Detecting…
                    </>
                  ) : (
                    "Next: Auto-fill settings"
                  )}
                </button>
              </div>
            ) : null}

            <div className="form-control w-full min-w-0">
              <label className="label py-1" htmlFor={`${formId}-password`}>
                <span className="label-text text-sm font-medium">Password</span>
              </label>
              <input
                id={`${formId}-password`}
                type="password"
                autoComplete="new-password"
                required
                placeholder="••••••••••••••••"
                className="input input-bordered w-full min-w-0 font-mono text-sm"
                value={appPassword}
                onChange={(e) => {
                  setAppPassword(e.target.value);
                  setFormError("");
                }}
                disabled={submitting || connectStep !== 2}
              />
              <p className="mt-1 max-w-full break-words text-[0.6875rem] leading-snug text-base-content/50 sm:text-xs">
                Many hosts require an app-specific password; use the one your provider documents for IMAP/SMTP.
              </p>
            </div>

            {connectStep === 2 && discoveredConfig?.helpCta ? (
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
                <p className="text-xs text-base-content/70 mb-2">
                  Provider detected:{" "}
                  <span className="font-medium text-base-content capitalize">{discoveredConfig.provider}</span>.
                </p>
                {discoveredConfig.provider === "google" ? (
                  <p className="text-[0.6875rem] text-base-content/55 mb-2 leading-snug">
                    Google only lets you create an app password after{" "}
                    <strong className="font-medium text-base-content/70">2-Step Verification</strong> is turned on.
                    If the app-password page says the setting isn&rsquo;t available, enable 2-Step first, wait a minute,
                    then try again.
                  </p>
                ) : null}
                <div className="flex flex-col gap-2">
                  {discoveredConfig.provider === "google" ? (
                    <a
                      href="https://myaccount.google.com/signinoptions/two-step-verification"
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn btn-outline btn-sm w-full sm:w-auto"
                    >
                      Enable 2-Step Verification (Google)
                    </a>
                  ) : null}
                  {discoveredConfig.provider === "microsoft" ? (
                    <a
                      href="https://account.microsoft.com/security"
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn btn-outline btn-sm w-full sm:w-auto"
                    >
                      Security &amp; two-step verification (Microsoft)
                    </a>
                  ) : null}
                  <a
                    href={discoveredConfig.helpCta.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn btn-outline btn-sm w-full sm:w-auto"
                  >
                    {discoveredConfig.provider === "google"
                      ? "Generate Google App Password"
                      : discoveredConfig.helpCta.label}
                  </a>
                </div>
              </div>
            ) : null}

            <div className="space-y-3 rounded-lg border border-base-300 bg-base-200/30 p-3">
              <p className="text-xs font-medium text-base-content/70">Mail servers</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="form-control">
                    <label className="label py-0" htmlFor={`${formId}-imaph`}>
                      <span className="label-text text-xs">IMAP host</span>
                    </label>
                    <input
                      id={`${formId}-imaph`}
                      className="input input-bordered input-sm w-full"
                      value={imapHost}
                      onChange={(e) => {
                        setImapHost(e.target.value);
                        setFormError("");
                      }}
                      onBlur={() => {
                        const h = imapHost.trim();
                        if (h && !smtpHost.trim()) {
                          setSmtpHost(h);
                        }
                      }}
                      disabled={submitting || connectStep !== 2}
                      placeholder="mail.example.com"
                      autoComplete="off"
                    />
                  </div>
                  <div className="form-control">
                    <label className="label py-0" htmlFor={`${formId}-imapp`}>
                      <span className="label-text text-xs">IMAP port</span>
                    </label>
                    <input
                      id={`${formId}-imapp`}
                      className="input input-bordered input-sm w-full"
                      inputMode="numeric"
                      value={imapPort}
                      onChange={(e) => {
                        setImapPort(e.target.value);
                        setFormError("");
                      }}
                      disabled={submitting || connectStep !== 2}
                      min={PORT_MIN}
                      max={PORT_MAX}
                    />
                  </div>
                </div>
                <label className="label cursor-pointer justify-start gap-2 py-0">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-sm"
                    checked={imapSecure}
                    onChange={(e) => setImapSecure(e.target.checked)}
                    disabled={submitting || connectStep !== 2}
                  />
                  <span className="label-text text-xs">IMAP SSL/TLS (typical)</span>
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="form-control">
                    <label className="label py-0" htmlFor={`${formId}-smtph`}>
                      <span className="label-text text-xs">SMTP host</span>
                    </label>
                    <input
                      id={`${formId}-smtph`}
                      className="input input-bordered input-sm w-full"
                      value={smtpHost}
                      onChange={(e) => {
                        setSmtpHost(e.target.value);
                        setFormError("");
                      }}
                      disabled={submitting || connectStep !== 2}
                      placeholder="Often same as IMAP host"
                      autoComplete="off"
                    />
                  </div>
                  <div className="form-control">
                    <label className="label py-0" htmlFor={`${formId}-smtpp`}>
                      <span className="label-text text-xs">SMTP port</span>
                    </label>
                    <input
                      id={`${formId}-smtpp`}
                      className="input input-bordered input-sm w-full"
                      inputMode="numeric"
                      value={smtpPort}
                      onChange={(e) => {
                        setSmtpPort(e.target.value);
                        setFormError("");
                      }}
                      disabled={submitting || connectStep !== 2}
                      min={PORT_MIN}
                      max={PORT_MAX}
                    />
                  </div>
                </div>
                <label className="label cursor-pointer justify-start gap-2 py-0">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-sm"
                    checked={smtpSecure}
                    onChange={(e) => setSmtpSecure(e.target.checked)}
                    disabled={submitting || connectStep !== 2}
                  />
                  <span className="label-text text-xs">SMTP implicit SSL (e.g. port 465)</span>
                </label>
            </div>

            {formError ? (
              <p className="text-xs text-error" role="alert">
                {formError}
              </p>
            ) : null}
          </form>

          <div className="modal-action mt-6">
            <button type="button" className="btn btn-ghost" onClick={closeModal} disabled={submitting}>
              Cancel
            </button>
            <button
              type="submit"
              form={formId}
              className="btn btn-primary gap-2"
              disabled={submitting || connectStep !== 2}
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Verifying…
                </>
              ) : (
                "Verify & save"
              )}
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button type="submit" aria-label="Close dialog" />
        </form>
      </dialog>

      <dialog ref={addressDialogRef} className="modal" onClose={closeAddressDialog}>
        <div className="modal-box max-w-lg">
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-semibold text-lg text-base-content">Add your mailing address</h2>
            <button
              type="button"
              onClick={closeAddressDialog}
              className="btn btn-sm btn-circle btn-ghost text-base-content/60 -mt-1 -mr-1"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>
          <p className="text-sm text-base-content/65 mt-2">
            U.S. CAN-SPAM requires a <strong className="font-medium text-base-content/80">valid physical postal address</strong>{" "}
            on commercial email. This address is appended to messages you send with the unsubscribe link so recipients know
            where you are located.
          </p>
          <form id={addressFormId} onSubmit={savePhysicalAddress} className="mt-4 space-y-3">
            <div className="form-control">
              <label className="label py-1" htmlFor={`${addressFormId}-addr`}>
                <span className="label-text text-sm font-medium">Postal address</span>
              </label>
              <textarea
                id={`${addressFormId}-addr`}
                className="textarea textarea-bordered w-full min-h-[100px] text-sm font-sans"
                placeholder="Your Business Name&#10;123 Main St&#10;City, ST 12345"
                value={addressDraft}
                onChange={(e) => {
                  setAddressDraft(e.target.value);
                  setAddressError("");
                }}
                disabled={addressBusy}
              />
            </div>
            {addressError ? (
              <p className="text-xs text-error" role="alert">
                {addressError}
              </p>
            ) : null}
          </form>
          <div className="modal-action flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={closeAddressDialog}
              disabled={addressBusy}
            >
              Skip for now
            </button>
            <button type="submit" form={addressFormId} className="btn btn-primary gap-2" disabled={addressBusy}>
              {addressBusy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              Save address
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button type="submit" aria-label="Close dialog" />
        </form>
      </dialog>
    </div>
  );
}
