"use client";

import { useUser } from "@clerk/nextjs";
import { useEffect, useMemo, useRef, useState } from "react";
import { FileText, Paperclip, RotateCcw, Trash2, X } from "lucide-react";
import { useCampaignOutreach } from "@/app/contexts/CampaignOutreachContext";
import { useConnectedEmails } from "@/app/contexts/ConnectedEmailsContext";
import { useSavedEmailLists } from "@/app/contexts/SavedEmailListsContext";
import { EMAIL_TEMPLATE_PRESETS } from "@/app/lib/campaignOutreach/emailTemplatePresets";
import { OUTREACH_MERGE_FIELDS } from "@/app/lib/campaignOutreach/mergeFieldPalette";
import {
  mergeOutreachTemplate,
  firstNameFromLeadName,
  type MergeOutreachContext,
} from "@/app/lib/campaignOutreach/mergeTemplate";
import {
  ALLOWED_CAMPAIGN_ATTACHMENT_MIME_TYPES,
  MAX_CAMPAIGN_ATTACHMENT_BYTES,
} from "@/app/lib/campaignOutreach/attachmentLimits";
import { getTextControlCaretIndexFromClientPoint } from "@/app/lib/dom/textControlCaretIndexFromPoint";

function inferMimeFromFilename(name: string): string | null {
  const ext = name.split(".").pop()?.toLowerCase();
  const map: Record<string, string> = {
    pdf: "application/pdf",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  };
  return ext && map[ext] ? map[ext] : null;
}

function formatMaxSize(): string {
  if (MAX_CAMPAIGN_ATTACHMENT_BYTES >= 1_000_000) {
    return `${(MAX_CAMPAIGN_ATTACHMENT_BYTES / 1_000_000).toFixed(1)} MB`;
  }
  return `${Math.round(MAX_CAMPAIGN_ATTACHMENT_BYTES / 1024)} KB`;
}

function insertAtCaret(
  text: string,
  insert: string,
  start: number,
  end: number,
): { next: string; caret: number } {
  const next = text.slice(0, start) + insert + text.slice(end);
  return { next, caret: start + insert.length };
}

function displayUserName(user: ReturnType<typeof useUser>["user"]): string {
  if (!user) return "";
  const full = user.fullName?.trim();
  if (full) return full;
  const first = user.firstName?.trim() ?? "";
  const last = user.lastName?.trim() ?? "";
  return [first, last].filter(Boolean).join(" ").trim();
}

function buildSampleMergeContext(params: {
  userDisplayName: string;
  racingSeason: string;
  sampleCompany: string;
  sampleContactName?: string;
}): MergeOutreachContext {
  return {
    recipientCompany: params.sampleCompany,
    recipientFirstName: firstNameFromLeadName(params.sampleContactName),
    senderName: params.userDisplayName.trim() || "Your name",
    season: params.racingSeason.trim() || new Date().getFullYear().toString(),
  };
}

/** Template preview + compliance modal — used on the campaign flow and standalone page. */
export default function CampaignTemplatePanel() {
  const templateDialogRef = useRef<HTMLDialogElement>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const subjectSelRef = useRef({ start: 0, end: 0 });
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const bodySelRef = useRef({ start: 0, end: 0 });
  /** Last focused subject or body — used when inserting merge tokens via click while focus is elsewhere */
  const mergeTargetRef = useRef<"subject" | "body">("body");
  /** Skip the click handler right after a drag gesture so we don’t insert twice */
  const mergeChipDragRef = useRef(false);
  const [complianceLoading, setComplianceLoading] = useState(false);
  const [complianceJson, setComplianceJson] = useState<Record<string, unknown> | null>(null);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);

  const { user } = useUser();
  const { lists } = useSavedEmailLists();
  const { accounts } = useConnectedEmails();

  const {
    includedListIds,
    senderAccountId,
    templateSubject,
    templateBody,
    selectedPresetId,
    templateAttachment,
    racingSeason,
    setTemplateSubject,
    setTemplateBody,
    setRacingSeason,
    applyEmailTemplatePreset,
    setTemplateAttachment,
    resetTemplateToDefaults,
  } = useCampaignOutreach();

  const userDisplayName = useMemo(() => displayUserName(user), [user]);

  const sampleLead = useMemo(() => {
    for (const listId of includedListIds) {
      const list = lists.find((l) => l.id === listId);
      const lead = list?.leads?.[0];
      if (lead?.email?.trim()) {
        return {
          company: lead.company?.trim() || "Their company",
          name: lead.name?.trim(),
        };
      }
    }
    return {
      company: "Acme Performance Parts",
      name: "Alex",
    };
  }, [includedListIds, lists]);

  const mergeCtx = useMemo(
    () =>
      buildSampleMergeContext({
        userDisplayName,
        racingSeason,
        sampleCompany: sampleLead.company,
        sampleContactName: sampleLead.name,
      }),
    [userDisplayName, racingSeason, sampleLead.company, sampleLead.name],
  );

  const mergedSubjectPreview = useMemo(
    () => mergeOutreachTemplate(templateSubject, mergeCtx),
    [templateSubject, mergeCtx],
  );
  const mergedBodyPreview = useMemo(
    () => mergeOutreachTemplate(templateBody, mergeCtx),
    [templateBody, mergeCtx],
  );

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

  const insertMergeTokenAt = (
    token: string,
    target: "subject" | "body",
    start: number,
    end: number,
  ) => {
    if (target === "subject") {
      const { next, caret } = insertAtCaret(templateSubject, token, start, end);
      setTemplateSubject(next);
      requestAnimationFrame(() => {
        const input = subjectRef.current;
        if (!input) return;
        input.focus();
        input.setSelectionRange(caret, caret);
        subjectSelRef.current = { start: caret, end: caret };
      });
      return;
    }
    const { next, caret } = insertAtCaret(templateBody, token, start, end);
    setTemplateBody(next);
    requestAnimationFrame(() => {
      const area = bodyRef.current;
      if (!area) return;
      area.focus();
      area.setSelectionRange(caret, caret);
      bodySelRef.current = { start: caret, end: caret };
    });
  };

  const insertMergeToken = (token: string) => {
    const subEl = subjectRef.current;
    const bodyEl = bodyRef.current;
    let target: "subject" | "body" = mergeTargetRef.current;
    if (subEl && subEl === document.activeElement) target = "subject";
    else if (bodyEl && bodyEl === document.activeElement) target = "body";

    if (target === "subject") {
      const el = subjectRef.current;
      let start = subjectSelRef.current.start;
      let end = subjectSelRef.current.end;
      if (el && el === document.activeElement) {
        start = el.selectionStart ?? 0;
        end = el.selectionEnd ?? 0;
      } else if (!el) {
        start = end = templateSubject.length;
      } else {
        start = Math.min(start, templateSubject.length);
        end = Math.min(end, templateSubject.length);
      }
      insertMergeTokenAt(token, "subject", start, end);
      return;
    }

    const ta = bodyRef.current;
    let start = bodySelRef.current.start;
    let end = bodySelRef.current.end;
    if (ta && ta === document.activeElement) {
      start = ta.selectionStart;
      end = ta.selectionEnd;
    } else if (!ta) {
      start = end = templateBody.length;
    } else {
      start = Math.min(start, templateBody.length);
      end = Math.min(end, templateBody.length);
    }
    insertMergeTokenAt(token, "body", start, end);
  };

  const onMergeFieldDrop =
    (field: "subject" | "body") =>
    (e: React.DragEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      e.preventDefault();
      const raw = e.dataTransfer.getData("text/plain").trim();
      if (!raw) return;
      mergeTargetRef.current = field;
      const el = e.currentTarget;
      const len = field === "subject" ? templateSubject.length : templateBody.length;
      const sel0 = el.selectionStart ?? 0;
      const sel1 = el.selectionEnd ?? 0;
      const selLo = Math.max(0, Math.min(sel0, sel1, len));
      const selHi = Math.min(Math.max(sel0, sel1), len);
      const hasSelection = sel0 !== sel1;
      const idx = getTextControlCaretIndexFromClientPoint(el, e.clientX, e.clientY);
      const idxClamped = Math.max(0, Math.min(idx, len));
      /* selection range is half-open [selLo, selHi); include drop on last char only */
      const dropInSelection =
        hasSelection && idxClamped >= selLo && idxClamped < selHi;
      const start = dropInSelection ? selLo : idxClamped;
      const end = dropInSelection ? selHi : idxClamped;
      insertMergeTokenAt(raw, field, Math.min(start, len), Math.min(end, len));
    };

  const onAttachmentPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAttachmentError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const mime = file.type || inferMimeFromFilename(file.name);
    if (!mime || !ALLOWED_CAMPAIGN_ATTACHMENT_MIME_TYPES.has(mime)) {
      setAttachmentError(
        "Use PDF, Word (.doc/.docx), or an image (JPEG, PNG, GIF, WebP).",
      );
      e.target.value = "";
      return;
    }
    if (file.size > MAX_CAMPAIGN_ATTACHMENT_BYTES) {
      setAttachmentError(`File is too large. Max size is ${formatMaxSize()}.`);
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        setAttachmentError("Could not read file.");
        return;
      }
      const comma = result.indexOf(",");
      const dataBase64 = comma >= 0 ? result.slice(comma + 1) : result;
      setTemplateAttachment({
        filename: file.name.replace(/[\\/]/g, "_").slice(0, 255),
        mimeType: mime,
        dataBase64,
      });
    };
    reader.onerror = () => setAttachmentError("Could not read file.");
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const clearAttachment = () => {
    setAttachmentError(null);
    setTemplateAttachment(null);
    if (attachmentInputRef.current) attachmentInputRef.current.value = "";
  };

  return (
    <>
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
              Sponsorship-focused starters open with “Hi,”. Click a merge chip or drag it into subject or
              body.{" "}
              <span className="font-medium text-base-content/70">
                {"{{company}}"}
              </span>{" "}
              becomes each recipient’s business;{" "}
              <span className="font-medium text-base-content/70">{"{{First_Name}}"}</span> uses the first
              word of the contact name;{" "}
              <span className="font-medium text-base-content/70">{"{{sender_name}}"}</span> uses your
              signed-in name when you send.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              className="btn btn-ghost btn-sm gap-2"
              onClick={() => resetTemplateToDefaults()}
            >
              <RotateCcw className="size-4" aria-hidden />
              Reset defaults
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm gap-2 shrink-0"
              onClick={openTemplatePreview}
            >
              <FileText className="size-4" aria-hidden />
              Preview template
            </button>
          </div>
        </div>

        <div className="p-4 space-y-6">
          <div>
            <p className="text-sm font-medium text-base-content mb-2">Starter templates</p>
            <p className="text-xs text-base-content/55 mb-3">
              Choose one of {EMAIL_TEMPLATE_PRESETS.length} sponsorship templates — you can edit everything
              after.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {EMAIL_TEMPLATE_PRESETS.map((preset) => {
                const active = selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyEmailTemplatePreset(preset.id)}
                    className={`text-left rounded-lg border px-3 py-2.5 transition-colors ${
                      active
                        ? "border-primary bg-primary/10 ring-2 ring-primary/30"
                        : "border-base-300 bg-base-100 hover:border-primary/40 hover:bg-base-200/40"
                    }`}
                  >
                    <span className="font-medium text-sm text-base-content block">{preset.title}</span>
                    <span className="text-xs text-base-content/55 line-clamp-2">{preset.summary}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="form-control w-full">
              <label className="label pt-0 px-0" htmlFor="campaign-racing-season">
                <span className="label-text font-medium">Season</span>
              </label>
              <input
                id="campaign-racing-season"
                type="text"
                className="input input-bordered w-full"
                value={racingSeason}
                onChange={(e) => setRacingSeason(e.target.value)}
                placeholder={new Date().getFullYear().toString()}
                maxLength={40}
                autoComplete="off"
              />
              <p className="text-[11px] text-base-content/50 mt-1 px-0.5">
                Fills <code className="text-xs">{"{{season}}"}</code>.
              </p>
            </div>
          </div>

          <div className="form-control w-full">
            <label className="label pt-0 px-0" htmlFor="campaign-template-subject">
              <span className="label-text font-medium">Subject</span>
            </label>
            <input
              ref={subjectRef}
              id="campaign-template-subject"
              type="text"
              className="input input-bordered w-full"
              value={templateSubject}
              onChange={(e) => setTemplateSubject(e.target.value)}
              onFocus={() => {
                mergeTargetRef.current = "subject";
              }}
              onSelect={(e) => {
                const t = e.currentTarget;
                subjectSelRef.current = {
                  start: t.selectionStart ?? 0,
                  end: t.selectionEnd ?? 0,
                };
              }}
              onKeyUp={(e) => {
                const t = e.currentTarget;
                subjectSelRef.current = {
                  start: t.selectionStart ?? 0,
                  end: t.selectionEnd ?? 0,
                };
              }}
              onMouseUp={(e) => {
                const t = e.currentTarget;
                subjectSelRef.current = {
                  start: t.selectionStart ?? 0,
                  end: t.selectionEnd ?? 0,
                };
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "copy";
              }}
              onDrop={onMergeFieldDrop("subject")}
              placeholder="Email subject"
              autoComplete="off"
            />
          </div>

          <div className="rounded-xl border border-base-300 bg-base-200/15 p-4 space-y-3">
            <div>
              <p className="text-sm font-medium text-base-content">Insert merge fields</p>
              <p className="text-xs text-base-content/55 mt-0.5">
                Click to insert in the focused field (or whichever you edited last), or drag a chip into
                subject or body. The <span className="text-primary font-medium">company</span> chip
                fills with each recipient’s business from your list when you send.
              </p>
            </div>
            <div className="flex flex-wrap gap-2" role="toolbar" aria-label="Merge field tokens">
              {OUTREACH_MERGE_FIELDS.map((field) => {
                const primary = field.primary === true;
                return (
                  <button
                    key={field.token}
                    type="button"
                    draggable
                    onDragStart={(ev) => {
                      mergeChipDragRef.current = true;
                      ev.dataTransfer.setData("text/plain", field.token);
                      ev.dataTransfer.effectAllowed = "copy";
                    }}
                    onDragEnd={() => {
                      /* Defer clear so any stray click after drop runs while the flag is still true */
                      window.setTimeout(() => {
                        mergeChipDragRef.current = false;
                      }, 0);
                    }}
                    onClick={(ev) => {
                      if (mergeChipDragRef.current) {
                        ev.preventDefault();
                        return;
                      }
                      insertMergeToken(field.token);
                    }}
                    title={`${field.description} — drag into subject or body`}
                    className={`cursor-grab active:cursor-grabbing inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-mono transition-colors select-none ${
                      primary
                        ? "border-primary bg-primary/15 text-primary ring-1 ring-primary/25 hover:bg-primary/20"
                        : "border-base-300 bg-base-100 hover:border-primary/40 hover:bg-base-200/50"
                    }`}
                  >
                    {field.token}
                    {primary ? (
                      <span className="sr-only">Primary field — their company from list</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-control w-full">
            <label className="label pt-0 px-0" htmlFor="campaign-template-body">
              <span className="label-text font-medium">Body</span>
            </label>
            <textarea
              ref={bodyRef}
              id="campaign-template-body"
              className="textarea textarea-bordered w-full min-h-[220px] font-sans text-sm leading-relaxed"
              value={templateBody}
              onChange={(e) => setTemplateBody(e.target.value)}
              onFocus={() => {
                mergeTargetRef.current = "body";
              }}
              onSelect={(e) => {
                const t = e.currentTarget;
                bodySelRef.current = { start: t.selectionStart, end: t.selectionEnd };
              }}
              onKeyUp={(e) => {
                const t = e.currentTarget;
                bodySelRef.current = { start: t.selectionStart, end: t.selectionEnd };
              }}
              onMouseUp={(e) => {
                const t = e.currentTarget;
                bodySelRef.current = { start: t.selectionStart, end: t.selectionEnd };
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "copy";
              }}
              onDrop={onMergeFieldDrop("body")}
              placeholder="Email body"
              spellCheck
            />
            <p className="text-[11px] text-base-content/50 mt-1.5">
              Sample merge (first contact from your selected lists):{" "}
              <span className="text-base-content/70">
                {sampleLead.company} · {userDisplayName || "(sign in for your name)"}
              </span>
            </p>
          </div>

          <div className="rounded-lg border border-base-300 bg-base-200/20 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Paperclip className="size-4 text-base-content/70 shrink-0" aria-hidden />
              <span className="font-medium text-sm text-base-content">Attachment (optional)</span>
            </div>
            <p className="text-xs text-base-content/55 mb-3">
              PDF, Word, or images up to {formatMaxSize()}. Same file is sent with every message in this
              campaign when sending is enabled.
            </p>
            <input
              ref={attachmentInputRef}
              type="file"
              className="sr-only"
              accept=".pdf,.doc,.docx,image/jpeg,image/png,image/gif,image/webp"
              onChange={onAttachmentPick}
              aria-label="Attach file"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="btn btn-outline btn-sm gap-2"
                onClick={() => attachmentInputRef.current?.click()}
              >
                <Paperclip className="size-4" aria-hidden />
                Choose file
              </button>
              {templateAttachment ? (
                <span className="text-sm text-base-content/80 flex items-center gap-2 min-w-0">
                  <span className="truncate font-medium" title={templateAttachment.filename}>
                    {templateAttachment.filename}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs btn-square text-error"
                    onClick={clearAttachment}
                    aria-label="Remove attachment"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </span>
              ) : (
                <span className="text-xs text-base-content/45">No file attached</span>
              )}
            </div>
            {attachmentError ? (
              <p className="text-sm text-error mt-2" role="alert">
                {attachmentError}
              </p>
            ) : null}
          </div>
        </div>
      </section>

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
                Subject (as written)
              </p>
              <p className="text-sm font-medium text-base-content rounded-lg border border-base-300 bg-base-200/30 px-3 py-2">
                {templateSubject || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50 mb-1">
                Body (as written)
              </p>
              <pre className="text-sm text-base-content/90 whitespace-pre-wrap font-sans rounded-lg border border-base-300 bg-base-200/20 px-3 py-3 max-h-[min(28vh,220px)] overflow-y-auto">
                {templateBody || "—"}
              </pre>
            </div>

            <div className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary/80 mb-2">
                Sample merged (one recipient)
              </p>
              <p className="text-[11px] text-base-content/55 mb-2">
                Uses your profile name, season, the first lead’s company from your selected lists (or a
                placeholder), and merge tokens in the template.
              </p>
              <p className="text-xs text-base-content/50 mb-0.5">Subject</p>
              <p className="text-sm font-medium text-base-content mb-2">{mergedSubjectPreview || "—"}</p>
              <p className="text-xs text-base-content/50 mb-0.5">Body</p>
              <pre className="text-sm text-base-content/90 whitespace-pre-wrap font-sans rounded border border-base-300 bg-base-100 px-2 py-2 max-h-[min(32vh,260px)] overflow-y-auto">
                {mergedBodyPreview || "—"}
              </pre>
            </div>

            {templateAttachment ? (
              <div className="rounded-lg border border-base-300 bg-base-200/20 px-3 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50 mb-1">
                  Attachment
                </p>
                <p className="text-sm text-base-content">
                  {templateAttachment.filename}{" "}
                  <span className="text-base-content/55">({templateAttachment.mimeType})</span>
                </p>
              </div>
            ) : null}

            <div className="rounded-lg border border-base-300 bg-base-200/20 px-3 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50 mb-2">
                Compliance footer (appended to every send)
              </p>
              {!senderAccountId ? (
                <p className="text-sm text-base-content/60">
                  Choose a connected sender on Campaign setup to preview the CAN-SPAM footer and
                  unsubscribe button.
                </p>
              ) : complianceLoading ? (
                <p className="text-sm text-base-content/60">Loading footer preview…</p>
              ) : complianceJson && typeof complianceJson.error === "string" ? (
                <p className="text-sm text-error">{complianceJson.error}</p>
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
                  {complianceJson.postalOmitted === true ? (
                    <p className="text-xs text-base-content/60 mb-2">
                      Postal line is omitted for your account; unsubscribe and disclosure still apply.
                    </p>
                  ) : null}
                  <pre className="text-xs text-base-content/90 whitespace-pre-wrap font-sans rounded border border-base-300 bg-base-100 px-2 py-2 max-h-[min(40vh,260px)] overflow-y-auto">
                    {complianceJson.text as string}
                  </pre>
                  {typeof complianceJson.hint === "string" ? (
                    <p className="text-xs text-base-content/65 mt-2">{complianceJson.hint}</p>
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
    </>
  );
}
