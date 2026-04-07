"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { BadgeCheck, ChevronDown, List, Trash2, X } from "lucide-react";
import { useSavedEmailLists } from "@/app/contexts/SavedEmailListsContext";
import { isSavedEmailList } from "@/app/lib/validators/emailList";
import type { EmailVerificationSnapshot, SavedEmailList } from "@/app/types/emailList";

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function verificationBadge(snapshot: EmailVerificationSnapshot | undefined) {
  if (!snapshot) {
    return <span className="text-base-content/40 text-sm">—</span>;
  }
  const title = [
    snapshot.result,
    snapshot.reason,
    snapshot.checkedAt ? `Checked ${formatDate(snapshot.checkedAt)}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const label =
    snapshot.status === "safe"
      ? "Valid"
      : snapshot.status === "invalid"
        ? "Invalid"
        : snapshot.status === "risky"
          ? "Risky"
          : snapshot.status === "error"
            ? "Failed"
            : "Unknown";
  const cls =
    snapshot.status === "safe"
      ? "badge badge-success badge-sm whitespace-nowrap"
      : snapshot.status === "invalid"
        ? "badge badge-error badge-sm whitespace-nowrap"
        : snapshot.status === "risky"
          ? "badge badge-warning badge-sm whitespace-nowrap"
          : snapshot.status === "error"
            ? "badge badge-outline badge-error badge-sm whitespace-nowrap"
            : "badge badge-ghost badge-sm whitespace-nowrap";

  return (
    <span className={cls} title={title || label}>
      {label}
    </span>
  );
}

function ListCard({
  list,
  onRemove,
  storageLabel,
  signedIn,
  onListUpdated,
}: {
  list: SavedEmailList;
  onRemove: (id: string) => Promise<boolean>;
  storageLabel: string;
  signedIn: boolean;
  onListUpdated: (list: SavedEmailList) => void;
}) {
  const [open, setOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const removeDialogRef = useRef<HTMLDialogElement>(null);
  const selectAllRef = useRef<HTMLInputElement>(null);

  const leadIdsWithEmail = useMemo(
    () => list.leads.filter((l) => l.email.trim().length > 0).map((l) => l.id),
    [list.leads],
  );

  const allSelectableSelected =
    leadIdsWithEmail.length > 0 && leadIdsWithEmail.every((id) => selected.has(id));
  const someSelected = leadIdsWithEmail.some((id) => selected.has(id));

  useEffect(() => {
    const el = selectAllRef.current;
    if (!el) return;
    el.indeterminate = someSelected && !allSelectableSelected;
  }, [someSelected, allSelectableSelected]);

  useEffect(() => {
    if (!open) {
      setSelected(new Set());
      setVerifyError("");
    }
  }, [open, list.id]);

  const toggleSelectAll = useCallback(() => {
    if (allSelectableSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(leadIdsWithEmail));
    }
  }, [allSelectableSelected, leadIdsWithEmail]);

  const toggleRow = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleVerify = useCallback(async () => {
    if (!signedIn || selected.size === 0) return;
    setVerifyBusy(true);
    setVerifyError("");
    try {
      const r = await fetch("/api/me/email-lists/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ listId: list.id, leadIds: Array.from(selected) }),
      });
      const data: unknown = await r.json().catch(() => ({}));
      const errMsg =
        data &&
        typeof data === "object" &&
        "error" in data &&
        typeof (data as { error: unknown }).error === "string"
          ? (data as { error: string }).error
          : "Verification failed.";
      if (!r.ok) {
        setVerifyError(errMsg);
        return;
      }
      const payload = data as { list?: unknown };
      if (payload.list && isSavedEmailList(payload.list)) {
        onListUpdated(payload.list);
      }
    } catch {
      setVerifyError("Network error.");
    } finally {
      setVerifyBusy(false);
    }
  }, [signedIn, selected, list.id, onListUpdated]);

  const openRemove = () => removeDialogRef.current?.showModal();
  const closeRemove = () => removeDialogRef.current?.close();

  return (
    <div className="rounded-xl border border-base-300 bg-base-100 shadow-sm overflow-hidden">
      <div className="flex w-full min-w-0 items-stretch border-b border-base-200 bg-base-100">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 text-left hover:bg-base-200/40 transition-colors"
          aria-expanded={open}
        >
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <List className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-base-content truncate">{list.name}</p>
            <p className="text-xs text-base-content/55 mt-0.5">
              {list.leads.length} contact{list.leads.length === 1 ? "" : "s"} · {formatDate(list.createdAt)}
            </p>
          </div>
          <ChevronDown
            className={`size-5 shrink-0 text-base-content/45 transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>
        {open ? (
          <div className="flex shrink-0 flex-col justify-center gap-1 border-l border-base-200 bg-base-200/30 px-3 py-2 sm:flex-row sm:items-center sm:gap-2">
            {!signedIn ? (
              <span className="max-w-[140px] text-[11px] leading-snug text-base-content/50 sm:max-w-none sm:text-xs">
                Sign in to verify with DeBounce.
              </span>
            ) : (
              <>
                <span className="max-w-[100px] truncate text-[11px] text-base-content/55 sm:max-w-none sm:text-xs">
                  {selected.size > 0 ? `${selected.size} selected` : "Select rows"}
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm gap-1.5"
                  disabled={verifyBusy || selected.size === 0 || leadIdsWithEmail.length === 0}
                  title="Select contacts in the table (or click a row), then run DeBounce verification."
                  onClick={() => void handleVerify()}
                >
                  {verifyBusy ? (
                    <>
                      <span className="loading loading-spinner loading-xs" />
                      Verifying…
                    </>
                  ) : (
                    <>
                      <BadgeCheck className="size-4 shrink-0" aria-hidden />
                      Verify
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        ) : null}
      </div>

      {open && (
        <div className="border-t border-base-200 px-4 py-3 bg-base-200/20">
          <p className="text-xs text-base-content/55 mb-2">
            Click a row or use checkboxes to select contacts. Verify runs DeBounce on your selection (max 40 per run).
            Status appears in the table when complete.
          </p>
          {verifyError ? (
            <div role="alert" className="text-sm text-error mb-2">
              {verifyError}
            </div>
          ) : null}
          <div className="overflow-x-auto max-h-[min(50vh,360px)] overflow-y-auto rounded-lg border border-base-300/80 bg-base-100">
            <table className="table table-sm w-full min-w-[920px]">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-base-content/50">
                  <th className="bg-base-200/50 w-10">
                    <label className="cursor-pointer flex justify-center">
                      <span className="sr-only">Select all</span>
                      <input
                        ref={selectAllRef}
                        type="checkbox"
                        className="checkbox checkbox-sm"
                        checked={allSelectableSelected}
                        onChange={toggleSelectAll}
                        disabled={!signedIn || leadIdsWithEmail.length === 0}
                        aria-label="Select all contacts"
                      />
                    </label>
                  </th>
                  <th className="bg-base-200/50">Name</th>
                  <th className="bg-base-200/50">Title</th>
                  <th className="bg-base-200/50">Company</th>
                  <th className="bg-base-200/50">Domain</th>
                  <th className="bg-base-200/50">Email</th>
                  <th className="bg-base-200/50">Verified</th>
                </tr>
              </thead>
              <tbody>
                {list.leads.map((row) => {
                  const hasEmail = row.email.trim().length > 0;
                  const selectable = signedIn && hasEmail;
                  const isSelected = selected.has(row.id);
                  return (
                    <tr
                      key={row.id}
                      aria-selected={selectable ? isSelected : undefined}
                      tabIndex={selectable ? 0 : undefined}
                      onClick={(e) => {
                        if (!selectable) return;
                        const t = e.target as HTMLElement;
                        if (t.closest("a, button, input")) return;
                        toggleRow(row.id);
                      }}
                      onKeyDown={(e) => {
                        if (!selectable) return;
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggleRow(row.id);
                        }
                      }}
                      className={`border-base-200 transition-colors ${
                        selectable ? "cursor-pointer hover:bg-base-200/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary" : ""
                      } ${isSelected ? "bg-primary/10 hover:bg-primary/15" : ""}`}
                    >
                      <td className="w-10">
                        <label
                          className={`flex justify-center ${selectable ? "cursor-pointer" : "cursor-default"}`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="sr-only">Select {row.name}</span>
                          <input
                            type="checkbox"
                            className="checkbox checkbox-sm"
                            checked={isSelected}
                            onChange={() => toggleRow(row.id)}
                            disabled={!selectable}
                            aria-label={`Select ${row.name}`}
                          />
                        </label>
                      </td>
                      <td className="text-sm font-medium">{row.name}</td>
                      <td className="text-sm text-base-content/80">{row.title}</td>
                      <td className="text-sm text-base-content/80">{row.company}</td>
                      <td className="text-sm">
                        {row.domain ? (
                          <a
                            href={`https://${row.domain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link link-primary truncate max-w-[min(320px,36vw)] inline-block"
                          >
                            {row.domain}
                          </a>
                        ) : (
                          <span className="text-base-content/45">—</span>
                        )}
                      </td>
                      <td>
                        {row.email ? (
                          <a href={`mailto:${row.email}`} className="link link-primary text-sm truncate max-w-[min(380px,42vw)] inline-block">
                            {row.email}
                          </a>
                        ) : (
                          <span className="text-base-content/45">—</span>
                        )}
                      </td>
                      <td className="align-middle">{verificationBadge(row.emailVerification)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex justify-end">
            <button type="button" className="btn btn-outline btn-sm btn-error gap-1.5" onClick={openRemove}>
              <Trash2 className="size-4" aria-hidden />
              Delete list
            </button>
          </div>
        </div>
      )}

      <dialog ref={removeDialogRef} className="modal" onClose={closeRemove}>
        <div className="modal-box max-w-md">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-semibold text-lg">Delete this list?</h2>
            <button
              type="button"
              onClick={closeRemove}
              className="btn btn-sm btn-circle btn-ghost -mt-1 -mr-1"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>
          <p className="text-sm text-base-content/65 py-3">
            &ldquo;{list.name}&rdquo; and its {list.leads.length} saved contact
            {list.leads.length === 1 ? "" : "s"} will be removed {storageLabel}.
          </p>
          <div className="modal-action">
            <button type="button" className="btn btn-ghost" onClick={closeRemove} disabled={deleteBusy}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-error"
              disabled={deleteBusy}
              onClick={async () => {
                setDeleteBusy(true);
                try {
                  const ok = await onRemove(list.id);
                  if (ok) {
                    closeRemove();
                    setOpen(false);
                  }
                } finally {
                  setDeleteBusy(false);
                }
              }}
            >
              {deleteBusy ? "Deleting…" : "Delete"}
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button type="submit" aria-label="Close" />
        </form>
      </dialog>
    </div>
  );
}

export default function SavedListsDashboard() {
  const { userId, isLoaded } = useAuth();
  const { lists, ready, removeList, replaceList, syncError, clearSyncError } =
    useSavedEmailLists();

  const signedIn = isLoaded && Boolean(userId);
  const storageLabel = signedIn ? "from your account" : "on this device only";
  const introCopy = signedIn
    ? "Email lists you saved from Find Sponsors are stored in your account and sync when you sign in."
    : "Email lists you save stay on this browser only until you sign in.";

  const sorted = useMemo(
    () => [...lists].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [lists],
  );

  return (
    <div className="p-3 sm:p-4 md:p-6 w-full max-w-full min-w-0 pb-24 md:pb-6">
      <div className="w-full max-w-7xl flex flex-col gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">Lists</h1>
          <p className="text-sm text-base-content/60 mt-2 max-w-3xl">
            {introCopy}{" "}
            Open <strong className="font-medium text-base-content/75">Find Sponsors</strong>, select contacts, then{" "}
            <strong className="font-medium text-base-content/75">Add to list</strong> to name and save a list.
          </p>
        </div>

        {syncError ? (
          <div
            role="alert"
            className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-base-content flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <span>{syncError}</span>
            <button type="button" className="btn btn-sm btn-ghost shrink-0" onClick={clearSyncError}>
              Dismiss
            </button>
          </div>
        ) : null}

        {!ready ? (
          <div className="rounded-xl border border-dashed border-base-300 bg-base-100/60 px-4 py-12 text-center text-sm text-base-content/55">
            Loading…
          </div>
        ) : sorted.length === 0 ? (
          <div className="rounded-xl border border-dashed border-base-300 bg-base-100/60 px-4 py-14 text-center">
            <List className="size-12 mx-auto text-base-content/25 mb-3" aria-hidden />
            <p className="text-sm text-base-content/65 max-w-sm mx-auto">
              No saved lists yet. Go to <strong className="text-base-content/80">Find Sponsors</strong>, run a search,
              select rows, and use <strong className="text-base-content/80">Add to list</strong> to save them here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {sorted.map((list) => (
              <ListCard
                key={list.id}
                list={list}
                onRemove={removeList}
                storageLabel={storageLabel}
                signedIn={signedIn}
                onListUpdated={replaceList}
              />
            ))}
          </div>
        )}
      </div>
      <div className="h-16 md:h-20" aria-hidden />
    </div>
  );
}
