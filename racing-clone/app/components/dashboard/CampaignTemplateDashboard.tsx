"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, X } from "lucide-react";
import { useCampaignOutreach } from "@/app/contexts/CampaignOutreachContext";

export default function CampaignTemplateDashboard() {
  const templateDialogRef = useRef<HTMLDialogElement>(null);
  const [complianceLoading, setComplianceLoading] = useState(false);
  const [complianceJson, setComplianceJson] = useState<Record<string, unknown> | null>(null);
  const {
    activeCampaignName,
    senderAccountId,
    templateSubject,
    templateBody,
  } = useCampaignOutreach();

  useEffect(() => {
    let cancelled = false;
    if (!senderAccountId) {
      setComplianceJson(null);
      setComplianceLoading(false);
      return;
    }
    setComplianceLoading(true);
    void (async () => {
      try {
        const r = await fetch(
          `/api/me/email-connections/compliance-preview?connectionId=${encodeURIComponent(senderAccountId)}`,
        );
        const j: unknown = await r.json().catch(() => ({}));
        if (!cancelled) {
          setComplianceJson(
            j && typeof j === "object" ? (j as Record<string, unknown>) : { error: "Invalid response" },
          );
        }
      } catch {
        if (!cancelled) setComplianceJson({ error: "Network error loading compliance preview" });
      } finally {
        if (!cancelled) setComplianceLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [senderAccountId]);

  const openTemplatePreview = () => templateDialogRef.current?.showModal();
  const closeTemplatePreview = () => templateDialogRef.current?.close();

  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="max-w-3xl flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">
            Email template
          </h1>
          <p className="text-sm text-base-content/60 max-w-xl">
            Review the template and compliance footer for{" "}
            <span className="font-medium text-base-content/80">{activeCampaignName}</span>.
          </p>
        </div>

        <section
          className="rounded-xl border border-base-300 bg-base-100 shadow-sm overflow-hidden"
          aria-labelledby="campaign-template-heading"
        >
          <div className="border-b border-base-300 bg-base-200/40 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="campaign-template-heading" className="font-semibold text-base text-base-content">
                Email template
              </h2>
              <p className="text-xs text-base-content/55 mt-0.5">
                Placeholders like {"{{name}}"} merge when you send.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm gap-2 shrink-0"
              onClick={openTemplatePreview}
            >
              <FileText className="size-4" aria-hidden />
              Preview template
            </button>
          </div>
          <div className="p-4">
            <p className="text-sm text-base-content/70 line-clamp-2">{templateSubject}</p>
          </div>
        </section>
      </div>

      <dialog ref={templateDialogRef} className="modal" onClose={closeTemplatePreview}>
        <div className="modal-box max-w-2xl w-[calc(100%-2rem)]">
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-semibold text-lg text-base-content">Campaign email template</h2>
            <button
              type="button"
              onClick={closeTemplatePreview}
              className="btn btn-sm btn-circle btn-ghost text-base-content/60 -mt-1 -mr-1"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="mt-4 space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50 mb-1">
                Subject
              </p>
              <p className="text-sm font-medium text-base-content rounded-lg border border-base-300 bg-base-200/30 px-3 py-2">
                {templateSubject || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50 mb-1">
                Body
              </p>
              <pre className="text-sm text-base-content/90 whitespace-pre-wrap font-sans rounded-lg border border-base-300 bg-base-200/20 px-3 py-3 max-h-[min(50vh,320px)] overflow-y-auto">
                {templateBody || "—"}
              </pre>
            </div>

            <div className="rounded-lg border border-base-300 bg-base-200/20 px-3 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50 mb-2">
                Compliance footer (appended to every send)
              </p>
              {!senderAccountId ? (
                <p className="text-sm text-base-content/60">
                  Choose a connected sender on Campaign setup to preview the CAN-SPAM footer and unsubscribe button.
                </p>
              ) : complianceLoading ? (
                <p className="text-sm text-base-content/60">Loading footer preview…</p>
              ) : complianceJson && typeof complianceJson.error === "string" ? (
                <p className="text-sm text-warning">{complianceJson.error}</p>
              ) : complianceJson && complianceJson.hasAddress === false ? (
                <p className="text-sm text-base-content/70">
                  {typeof complianceJson.message === "string"
                    ? complianceJson.message
                    : "Add a postal address in Connected Emails."}
                </p>
              ) : complianceJson &&
                complianceJson.hasAddress === true &&
                typeof complianceJson.text === "string" ? (
                <>
                  <p className="text-xs text-base-content/55 mb-2">
                    Plain-text view (HTML version includes a styled <strong>Unsubscribe</strong>{" "}
                    button). Sample body + legal footer:
                  </p>
                  <pre className="text-xs text-base-content/90 whitespace-pre-wrap font-sans rounded border border-base-300 bg-base-100 px-2 py-2 max-h-[min(40vh,260px)] overflow-y-auto">
                    {complianceJson.text as string}
                  </pre>
                  {typeof complianceJson.hint === "string" ? (
                    <p className="text-xs text-warning mt-2">{complianceJson.hint}</p>
                  ) : null}
                </>
              ) : (
                <p className="text-sm text-base-content/60">Could not load compliance preview.</p>
              )}
            </div>
          </div>
          <div className="modal-action">
            <button type="button" className="btn btn-primary" onClick={closeTemplatePreview}>
              Close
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
