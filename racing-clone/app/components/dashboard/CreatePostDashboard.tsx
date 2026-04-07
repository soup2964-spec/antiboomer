"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  ChevronDown,
  Download,
  ListPlus,
  MoreHorizontal,
  Save,
  Search,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useFindEmailsSearch } from "@/app/contexts/FindEmailsSearchContext";
import { useSavedEmailLists } from "@/app/contexts/SavedEmailListsContext";
import SponsorSearchLoading from "@/app/components/dashboard/SponsorSearchLoading";
import { normalizeLeadsFromApiPayload } from "@/app/lib/findSponsors/leadsFromJson";
import type { LeadRow, SavedEmailList } from "@/app/types/emailList";

function companyInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "?";
}

function CompanyAvatar({ company }: { company: string }) {
  const initials = companyInitials(company);
  const hue =
    company.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <span
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold text-base-content ring-1 ring-base-300/80 bg-base-200"
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 28% 92%) 0%, hsl(${(hue + 40) % 360} 22% 88%) 100%)`,
      }}
      aria-hidden
    >
      {initials}
    </span>
  );
}

const toolbarBtn =
  "inline-flex items-center gap-1.5 rounded-lg border border-base-300 bg-base-100 px-3 py-1.5 text-sm font-medium text-base-content/90 shadow-sm transition-colors hover:bg-base-200/80 active:bg-base-200 disabled:pointer-events-none disabled:opacity-40";

const saveListFormId = "save-email-list-form";

const MAX_EXCLUDE_IN_REQUEST = 2500;
const EMAIL_LIKE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i;

function savedListsExcludeEmails(lists: SavedEmailList[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const list of lists) {
    for (const lead of list.leads) {
      const k = lead.email.trim().toLowerCase();
      if (!EMAIL_LIKE.test(k) || seen.has(k)) continue;
      seen.add(k);
      out.push(k);
      if (out.length >= MAX_EXCLUDE_IN_REQUEST) return out;
    }
  }
  return out;
}

export default function CreatePostDashboard() {
  const router = useRouter();
  const {
    searchNonce,
    lastSearchParams,
    searching,
    setSearching,
    resetFindSponsorsSession,
    resultsResetTick,
  } = useFindEmailsSearch();
  const { addList, lists } = useSavedEmailLists();
  const excludeEmails = useMemo(
    () => savedListsExcludeEmails(lists),
    [lists],
  );
  const excludeEmailsRef = useRef<string[]>([]);
  excludeEmailsRef.current = excludeEmails;

  const [rows, setRows] = useState<LeadRow[]>([]);
  const [searchError, setSearchError] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const saveDialogRef = useRef<HTMLDialogElement>(null);
  const [listName, setListName] = useState("");
  const [saveError, setSaveError] = useState("");

  const openSaveDialog = () => saveDialogRef.current?.showModal();
  const closeSaveDialog = () => {
    saveDialogRef.current?.close();
    setListName("");
    setSaveError("");
  };

  useEffect(() => {
    if (resultsResetTick === 0) return;
    setRows([]);
    setSelected(new Set());
    setSearchError("");
  }, [resultsResetTick]);

  useEffect(() => {
    if (searchNonce === 0) return;
    const params = lastSearchParams;
    if (!params) return;

    setSearching(true);
    setSelected(new Set());
    setSearchError("");

    if (!params.city.trim() || !params.zipCode.trim()) {
      setRows([]);
      setSearchError("Enter both city and ZIP in the Find Sponsors panel.");
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/find-sponsors/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          signal: controller.signal,
          body: JSON.stringify({
            city: params.city,
            zipCode: params.zipCode,
            businessType: params.businessType,
            excludeEmails: excludeEmailsRef.current,
          }),
        });

        const data: unknown = await res.json().catch(() => ({}));
        const errMsg =
          data &&
          typeof data === "object" &&
          "error" in data &&
          typeof (data as { error: unknown }).error === "string"
            ? (data as { error: string }).error
            : "Search failed. Try again.";

        if (!res.ok) {
          if (!cancelled) {
            setRows([]);
            setSearchError(errMsg);
          }
          return;
        }

        const leads = normalizeLeadsFromApiPayload(data);
        const apiMessage =
          data &&
          typeof data === "object" &&
          "message" in data &&
          typeof (data as { message: unknown }).message === "string"
            ? (data as { message: string }).message.trim()
            : "";

        if (!cancelled) {
          setRows(leads);
          if (leads.length === 0) {
            setSearchError(
              apiMessage ||
                "No leads returned. Refine city, ZIP, or business type.",
            );
          }
        }
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return;
        if (!cancelled) {
          setRows([]);
          setSearchError("Network error. Check your connection and try again.");
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [searchNonce, lastSearchParams, setSearching]);

  const toggleOne = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    if (rows.length === 0) return;
    setSelected((prev) => {
      if (prev.size === rows.length) return new Set();
      return new Set(rows.map((r) => r.id));
    });
  }, [rows]);

  const allSelected = rows.length > 0 && selected.size === rows.length;
  const someSelected = selected.size > 0;
  const selectAllRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = selectAllRef.current;
    if (!el) return;
    el.indeterminate = someSelected && !allSelected;
  }, [someSelected, allSelected]);

  const selectionLabel = useMemo(() => {
    if (selected.size === 0) return "0 selected";
    return `${selected.size} selected`;
  }, [selected.size]);

  const selectedLeads = useMemo(
    () => rows.filter((r) => selected.has(r.id)),
    [rows, selected],
  );

  const handleSaveList = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = listName.trim();
    if (!trimmed) {
      setSaveError("Enter a name for this list.");
      return;
    }
    if (selectedLeads.length === 0) {
      setSaveError("No contacts selected.");
      return;
    }
    const result = await addList(trimmed, selectedLeads);
    if (!result.ok) {
      setSaveError(result.error);
      return;
    }
    setSelected(new Set());
    closeSaveDialog();
  };

  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="w-full h-full flex flex-col gap-5 md:gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">
            Find Sponsors
          </h1>
          <p className="text-sm text-base-content/60 max-w-xl">
            Open <strong className="font-medium text-base-content/75">Find Sponsors</strong>{" "}
            in the sidebar, enter <strong className="font-medium text-base-content/75">city</strong>{" "}
            and <strong className="font-medium text-base-content/75">ZIP</strong>, optionally
            refine <strong className="font-medium text-base-content/75">business type</strong>, then
            click <strong className="font-medium text-base-content/75">Search</strong> to generate
            sponsor ideas for that area.
          </p>
        </div>

        {searchError && !searching && (
          <div
            className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
            role="alert"
          >
            {searchError}
          </div>
        )}

        {searching && <SponsorSearchLoading />}

        {!searching && rows.length === 0 && (
          <div className="rounded-xl border border-dashed border-base-300 bg-base-100/60 px-4 py-12 text-center">
            <p className="text-sm text-base-content/65 max-w-md mx-auto">
              {searchNonce === 0
                ? "No results yet. Use the Find Sponsors panel, enter city and ZIP, then click Search."
                : "No leads in the table. Fix any error above or try a different search."}
            </p>
          </div>
        )}

        {!searching && rows.length > 0 && (
          <div className="flex flex-col rounded-xl border border-base-300 bg-base-100 shadow-sm overflow-hidden">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 border-b border-base-300 bg-base-100 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    className="checkbox checkbox-sm rounded border-base-300"
                    checked={allSelected}
                    onChange={toggleAll}
                    aria-label="Select all rows"
                  />
                </label>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-sm font-medium text-base-content/80 hover:text-base-content"
                >
                  {selectionLabel}
                  <ChevronDown className="size-4 opacity-60" aria-hidden />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                <button
                  type="button"
                  className={toolbarBtn}
                  disabled={searching}
                  onClick={() => {
                    resetFindSponsorsSession();
                    router.push("/dashboard/create");
                  }}
                >
                  <Search className="size-4 opacity-70" aria-hidden />
                  New search
                </button>
                <button
                  type="button"
                  className={toolbarBtn}
                  disabled={!someSelected}
                  onClick={openSaveDialog}
                >
                  <ListPlus className="size-4 opacity-70" aria-hidden />
                  Add to list
                </button>
                <button type="button" className={toolbarBtn}>
                  Push to…
                  <ChevronDown className="size-3.5 opacity-60" aria-hidden />
                </button>
                <button type="button" className={toolbarBtn}>
                  <Download className="size-4 opacity-70" aria-hidden />
                  Export
                </button>
                <button type="button" className={toolbarBtn}>
                  <Save className="size-4 opacity-70" aria-hidden />
                  Saved searches
                </button>
                <button
                  type="button"
                  className={`${toolbarBtn} px-2.5`}
                  aria-label="More actions"
                >
                  <MoreHorizontal className="size-4 opacity-70" />
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto overflow-y-auto max-h-[min(60vh,520px)]">
              <table className="table w-full min-w-[960px]">
                <thead>
                  <tr className="border-b border-base-300 bg-base-200/50 text-left text-xs font-semibold uppercase tracking-wide text-base-content/55">
                    <th className="w-10 bg-base-200/50" />
                    <th className="min-w-[140px] border-r border-base-300/80 bg-base-200/50">
                      Name
                    </th>
                    <th className="min-w-[160px] border-r border-base-300/80 bg-base-200/50">
                      Title
                    </th>
                    <th className="min-w-[200px] border-r border-base-300/80 bg-base-200/50">
                      Company
                    </th>
                    <th className="min-w-[180px] border-r border-base-300/80 bg-base-200/50">
                      Domain
                    </th>
                    <th className="min-w-[220px] bg-base-200/50">Email</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-base-200 hover:bg-base-200/30 transition-colors"
                    >
                      <td className="w-10 align-middle">
                        <input
                          type="checkbox"
                          className="checkbox checkbox-sm rounded border-base-300"
                          checked={selected.has(row.id)}
                          onChange={() => toggleOne(row.id)}
                          aria-label={`Select ${row.name}`}
                        />
                      </td>
                      <td className="align-middle text-sm font-medium text-base-content">
                        {row.name}
                      </td>
                      <td className="align-middle text-sm text-base-content/85">
                        {row.title}
                      </td>
                      <td className="align-middle">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CompanyAvatar company={row.company} />
                          <span className="text-sm text-base-content/90 truncate">
                            {row.company}
                          </span>
                        </div>
                      </td>
                      <td className="align-middle">
                        {row.domain ? (
                          <a
                            href={`https://${row.domain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link link-hover text-sm text-primary truncate max-w-[200px] inline-block"
                          >
                            {row.domain}
                          </a>
                        ) : (
                          <span className="text-sm text-base-content/45">—</span>
                        )}
                      </td>
                      <td className="align-middle">
                        {row.email ? (
                          <a
                            href={`mailto:${row.email}`}
                            className="link link-hover text-sm font-normal text-primary truncate max-w-[280px] inline-block align-bottom"
                          >
                            {row.email}
                          </a>
                        ) : (
                          <span className="text-sm text-base-content/45">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <dialog ref={saveDialogRef} className="modal" onClose={closeSaveDialog}>
        <div className="modal-box max-w-md">
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-semibold text-lg text-base-content">Save to list</h2>
            <button
              type="button"
              onClick={closeSaveDialog}
              className="btn btn-sm btn-circle btn-ghost text-base-content/60 -mt-1 -mr-1"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>
          <p className="text-sm text-base-content/60 mt-1 mb-4">
            {someSelected
              ? `Saving ${selected.size} selected contact${selected.size === 1 ? "" : "s"} to a new list.`
              : "Select contacts in the table first."}
          </p>
          <form id={saveListFormId} onSubmit={handleSaveList} className="space-y-4">
            <div className="form-control w-full">
              <label className="label py-1" htmlFor="save-list-name">
                <span className="label-text text-sm font-medium">List name</span>
              </label>
              <input
                id="save-list-name"
                type="text"
                autoComplete="off"
                placeholder="e.g. Austin body shops — March"
                className="input input-bordered w-full"
                value={listName}
                onChange={(e) => {
                  setListName(e.target.value);
                  setSaveError("");
                }}
                maxLength={120}
              />
              {saveError ? (
                <p className="text-xs text-error mt-1.5" role="alert">
                  {saveError}
                </p>
              ) : null}
            </div>
          </form>
          <div className="modal-action">
            <button type="button" className="btn btn-ghost" onClick={closeSaveDialog}>
              Cancel
            </button>
            <button
              type="submit"
              form={saveListFormId}
              className="btn btn-primary"
              disabled={!someSelected}
            >
              Save list
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button type="submit" aria-label="Close dialog" />
        </form>
      </dialog>

      <div className="h-16 md:h-20" aria-hidden />
    </div>
  );
}
