"use client";

import { useCallback, useId, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2, Upload } from "lucide-react";
import {
  applyNameTemplate,
  buildSmsHref,
  normalizePhoneForSms,
  parseLeadsFromCsv,
  type ParsedLead,
} from "./parseLeadsCsv";

const DEFAULT_TEMPLATE =
  "Hey [Name], it's Bob from Bob's Roofing. We have an opening this Thursday — want a 10% discount?";

export default function ClientReactivatorClient() {
  const inputId = useId();
  const [leads, setLeads] = useState<ParsedLead[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [fileName, setFileName] = useState<string | null>(null);

  const onFile = useCallback((file: File | null) => {
    setParseError(null);
    setFileName(null);
    setLeads([]);
    if (!file) return;
    setFileName(file.name);
    void file.text().then((text) => {
      const { leads: next, error } = parseLeadsFromCsv(text);
      if (error) {
        setParseError(error);
        return;
      }
      setLeads(next);
    });
  }, []);

  const clearAll = useCallback(() => {
    setLeads([]);
    setParseError(null);
    setFileName(null);
  }, []);

  const leadRows = useMemo(() => {
    return leads.map((lead) => {
      const body = applyNameTemplate(template, lead.name);
      const href = buildSmsHref(lead.phone, body);
      const displayPhone = normalizePhoneForSms(lead.phone) || lead.phone;
      return { lead, href, displayPhone };
    });
  }, [leads, template]);

  return (
    <div className="w-full max-w-4xl flex flex-col gap-6 min-w-0">
      <Link
        href="/dashboard/automations"
        className="btn btn-ghost btn-sm w-fit gap-1.5 -ml-2 text-base-content/70"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to Automations
      </Link>

      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">Client reactivator</h1>
        <p className="text-sm text-base-content/60 mt-2 max-w-xl">
          Upload a CSV of leads, write one message template with{" "}
          <code className="text-sm bg-base-200 px-1.5 py-0.5 rounded text-base-content">[Name]</code>, then open SMS on
          your device per lead. Everything stays in this browser — no server storage.
        </p>
        <div
          className="mt-4 rounded-xl border border-warning/50 bg-warning/10 px-4 py-3 text-sm text-base-content max-w-2xl"
          role="note"
        >
          <p className="font-semibold text-base-content">Disclaimer</p>
          <p className="mt-1 text-base-content/80">
            <strong className="text-base-content">Launch SMS</strong> opens your phone&apos;s native messaging app. For
            this to work reliably, the business owner should run this tool on <strong className="text-base-content">their own phone</strong>{" "}
            (signed into Sponsorfi). Laptops and many desktops do not handle <code className="text-xs bg-base-200/80 px-1 rounded">sms:</code>{" "}
            links well, so messages may not open or send as expected.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6 shadow-sm space-y-6">
        <section className="space-y-2">
          <label htmlFor={inputId} className="text-sm font-medium text-base-content">
            Lead list (CSV)
          </label>
          <div
            className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 py-10 transition-colors ${
              fileName
                ? "border-primary/40 bg-primary/5"
                : "border-base-300 bg-base-200/30 hover:border-primary/30"
            }`}
          >
            <Upload className="size-10 text-base-content/40" aria-hidden />
            <div className="text-center text-sm text-base-content/70">
              {fileName ? (
                <span className="text-primary font-medium">{fileName}</span>
              ) : (
                <>
                  <span className="text-base-content font-medium">Drop a CSV here or click to browse</span>
                  <span className="block mt-1">Include columns for name and phone (e.g. Name, Phone)</span>
                </>
              )}
            </div>
            <input
              id={inputId}
              type="file"
              accept=".csv,text/csv"
              className="absolute inset-0 cursor-pointer opacity-0"
              onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            />
          </div>
          {parseError ? (
            <p className="text-sm text-error" role="alert">
              {parseError}
            </p>
          ) : null}
          {leads.length > 0 ? (
            <div className="flex justify-end">
              <button type="button" className="btn btn-ghost btn-sm gap-1.5 text-base-content/70" onClick={clearAll}>
                <Trash2 className="size-4" aria-hidden />
                Clear leads
              </button>
            </div>
          ) : null}
        </section>

        <section className="space-y-2">
          <label htmlFor="msg-template" className="text-sm font-medium text-base-content">
            Message template
          </label>
          <textarea
            id="msg-template"
            className="textarea textarea-bordered w-full min-h-[120px] text-base"
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            placeholder="Use [Name] where the contact's name should go."
            spellCheck
          />
          <p className="text-xs text-base-content/55">
            <code className="text-primary">[Name]</code> is replaced per row before opening SMS.
          </p>
        </section>

        {leads.length > 0 ? (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-base-content">
              Leads <span className="text-base-content/50 font-normal">({leads.length})</span>
            </h2>
            <div className="overflow-x-auto rounded-xl border border-base-300">
              <table className="table table-sm w-full min-w-[640px]">
                <thead>
                  <tr className="border-b border-base-300 bg-base-200/50 text-left text-xs uppercase tracking-wide text-base-content/60">
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Phone</th>
                    <th className="px-4 py-3 font-medium w-[1%] whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {leadRows.map(({ lead, href, displayPhone }) => (
                    <tr key={lead.id} className="border-b border-base-200 hover:bg-base-200/40">
                      <td className="px-4 py-3 text-base-content font-medium">{lead.name}</td>
                      <td className="px-4 py-3 text-base-content/70 font-mono text-sm">{displayPhone}</td>
                      <td className="px-4 py-3">
                        <a href={href} className="btn btn-primary btn-sm rounded-lg whitespace-nowrap">
                          Launch SMS
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-base-content/55">
              On a phone, <span className="font-medium text-base-content/70">Launch SMS</span> opens the native SMS app
              with the number and message filled in. Desktop support is inconsistent — use the owner&apos;s phone (see
              disclaimer above).
            </p>
          </section>
        ) : (
          !parseError && (
            <p className="text-sm text-base-content/55 text-center py-6 border border-dashed border-base-300 rounded-xl bg-base-200/20">
              Upload a CSV to preview leads and send texts.
            </p>
          )
        )}
      </div>
    </div>
  );
}
