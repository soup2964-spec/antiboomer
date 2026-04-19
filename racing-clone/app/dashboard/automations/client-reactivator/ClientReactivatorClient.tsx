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
    <div className="flex flex-col gap-6 w-full max-w-5xl min-w-0">
      <Link
        href="/dashboard/automations"
        className="btn btn-ghost btn-sm w-fit gap-1.5 -ml-2 text-neutral-400 hover:text-neutral-100"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to Automations
      </Link>

      <div className="rounded-2xl border border-neutral-700 bg-neutral-950 text-neutral-100 shadow-xl overflow-hidden">
        <div className="border-b border-neutral-800 px-4 py-4 sm:px-6 sm:py-5">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">Client reactivator</h1>
          <p className="text-sm text-neutral-400 mt-1 max-w-2xl">
            Upload a CSV of leads, write one message template with{" "}
            <code className="text-emerald-300/90 bg-neutral-900 px-1 rounded">[Name]</code>, then open SMS on your
            device per lead. Everything stays in this browser — no server storage.
          </p>
        </div>

        <div className="p-4 sm:p-6 space-y-6">
          <section className="space-y-2">
            <label htmlFor={inputId} className="text-sm font-medium text-neutral-200">
              Lead list (CSV)
            </label>
            <div
              className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 py-10 transition-colors ${
                fileName
                  ? "border-emerald-500/50 bg-emerald-950/20"
                  : "border-neutral-600 bg-neutral-900/50 hover:border-neutral-500"
              }`}
            >
              <Upload className="size-10 text-neutral-500" aria-hidden />
              <div className="text-center text-sm text-neutral-400">
                {fileName ? (
                  <span className="text-emerald-300 font-medium">{fileName}</span>
                ) : (
                  <>
                    <span className="text-neutral-200 font-medium">Drop a CSV here or click to browse</span>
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
              <p className="text-sm text-red-400" role="alert">
                {parseError}
              </p>
            ) : null}
            {leads.length > 0 ? (
              <div className="flex justify-end">
                <button type="button" className="btn btn-ghost btn-sm gap-1.5 text-neutral-400" onClick={clearAll}>
                  <Trash2 className="size-4" aria-hidden />
                  Clear leads
                </button>
              </div>
            ) : null}
          </section>

          <section className="space-y-2">
            <label htmlFor="msg-template" className="text-sm font-medium text-neutral-200">
              Message template
            </label>
            <textarea
              id="msg-template"
              className="textarea w-full min-h-[120px] rounded-xl border-neutral-700 bg-neutral-900 text-neutral-100 placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              placeholder="Use [Name] where the contact's name should go."
              spellCheck
            />
            <p className="text-xs text-neutral-500">
              <code className="text-emerald-400/90">[Name]</code> is replaced per row before opening SMS.
            </p>
          </section>

          {leads.length > 0 ? (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-neutral-200">
                  Leads <span className="text-neutral-500 font-normal">({leads.length})</span>
                </h2>
              </div>
              <div className="overflow-x-auto rounded-xl border border-neutral-800">
                <table className="table table-sm w-full min-w-[640px]">
                  <thead>
                    <tr className="border-b border-neutral-800 bg-neutral-900/80 text-left text-xs uppercase tracking-wide text-neutral-500">
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Phone</th>
                      <th className="px-4 py-3 font-medium w-[1%] whitespace-nowrap">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leadRows.map(({ lead, href, displayPhone }) => (
                      <tr key={lead.id} className="border-b border-neutral-800/80 hover:bg-neutral-900/40">
                        <td className="px-4 py-3 text-neutral-100 font-medium">{lead.name}</td>
                        <td className="px-4 py-3 text-neutral-400 font-mono text-sm">{displayPhone}</td>
                        <td className="px-4 py-3">
                          <a
                            href={href}
                            className="btn btn-sm rounded-lg border-0 bg-emerald-500 text-neutral-950 font-semibold hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 whitespace-nowrap"
                          >
                            Launch SMS
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-neutral-500">
                Tip: On desktop, <strong className="text-neutral-400">Launch SMS</strong> may open Messages (Mac) or
                your default handler. On phone, it opens the native SMS app with the number and message filled in.
              </p>
            </section>
          ) : (
            !parseError && (
              <p className="text-sm text-neutral-500 text-center py-6 border border-dashed border-neutral-800 rounded-xl">
                Upload a CSV to preview leads and send texts.
              </p>
            )
          )}
        </div>
      </div>
    </div>
  );
}
