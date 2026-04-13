"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronDown,
  List,
  ListPlus,
  Plus,
  Send,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { useCampaignOutreach } from "@/app/contexts/CampaignOutreachContext";
import type { AddListResult } from "@/app/contexts/SavedEmailListsContext";
import { useSavedEmailLists } from "@/app/contexts/SavedEmailListsContext";
import { countVerifiedSafeLeads } from "@/app/lib/emailList/campaignVerifiedLeads";
import { isSavedEmailList } from "@/app/lib/validators/emailList";
import type { EmailVerificationSnapshot, LeadRow, SavedEmailList } from "@/app/types/emailList";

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

type CustomListDraftRow = {
  name: string;
  title: string;
  company: string;
  domain: string;
  email: string;
};

function emptyCustomRow(): CustomListDraftRow {
  return { name: "", title: "", company: "", domain: "", email: "" };
}

function newLeadId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `lead-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function mergeLeadsIntoList(
  existing: SavedEmailList,
  incoming: LeadRow[],
): { next: SavedEmailList; added: number; skippedDuplicates: number } {
  const emailSet = new Set(
    existing.leads.map((l) => l.email.trim().toLowerCase()).filter(Boolean),
  );
  const merged = [...existing.leads];
  let skippedDuplicates = 0;
  for (const nl of incoming) {
    const e = nl.email.trim().toLowerCase();
    if (!e) continue;
    if (emailSet.has(e)) {
      skippedDuplicates++;
      continue;
    }
    emailSet.add(e);
    merged.push({
      ...nl,
      id: newLeadId(),
      email: nl.email.trim(),
      name: nl.name.trim(),
      title: nl.title.trim(),
      company: nl.company.trim(),
      domain: nl.domain?.trim() || undefined,
    });
  }
  const added = merged.length - existing.leads.length;
  return {
    next: { ...existing, leads: merged },
    added,
    skippedDuplicates,
  };
}

function MakeCustomListDialog({
  dialogRef,
  openVersion,
  addList,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  openVersion: number;
  addList: (name: string, leads: LeadRow[]) => Promise<AddListResult>;
}) {
  const [name, setName] = useState("");
  const [rows, setRows] = useState<CustomListDraftRow[]>(() => [emptyCustomRow()]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setName("");
    setRows([emptyCustomRow()]);
    setError("");
    setBusy(false);
  }, [openVersion]);

  const close = () => dialogRef.current?.close();

  const setRow = useCallback((index: number, patch: Partial<CustomListDraftRow>) => {
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, ...patch } : r)),
    );
  }, []);

  const addRow = useCallback(() => {
    setRows((prev) => [...prev, emptyCustomRow()]);
  }, []);

  const removeRow = useCallback((index: number) => {
    setRows((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  }, []);

  const handleSave = useCallback(async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Enter a name for this list.");
      return;
    }
    const leads: LeadRow[] = rows
      .map((r) => ({
        id: newLeadId(),
        name: r.name.trim(),
        title: r.title.trim(),
        company: r.company.trim(),
        domain: r.domain.trim() || undefined,
        email: r.email.trim(),
      }))
      .filter((l) => l.email.length > 0);

    if (leads.length === 0) {
      setError("Add at least one contact with an email address.");
      return;
    }

    setBusy(true);
    setError("");
    const result = await addList(trimmedName, leads);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    close();
  }, [name, rows, addList]);

  return (
    <dialog ref={dialogRef} className="modal" onClose={() => setBusy(false)}>
      <div className="modal-box max-w-4xl w-[min(100vw-2rem,56rem)] max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ListPlus className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-semibold text-lg">Make custom list</h2>
              <p className="text-xs text-base-content/55 mt-0.5">
                Name your list and add contacts manually. You can verify emails after saving.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            className="btn btn-sm btn-circle btn-ghost shrink-0 -mt-1 -mr-1"
            aria-label="Close"
            disabled={busy}
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <label className="form-control w-full">
            <span className="label py-1">
              <span className="label-text font-medium">List name</span>
            </span>
            <input
              type="text"
              className="input input-bordered w-full"
              placeholder="e.g. Q2 outreach — Midwest tracks"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={busy}
              autoComplete="off"
            />
          </label>

          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm font-medium">Contacts</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm gap-1"
                onClick={addRow}
                disabled={busy}
              >
                <Plus className="size-4" aria-hidden />
                Add row
              </button>
            </div>
            <div className="overflow-x-auto rounded-lg border border-base-300">
              <table className="table table-sm w-full min-w-[640px]">
                <thead>
                  <tr className="text-xs uppercase tracking-wide text-base-content/50">
                    <th className="bg-base-200/50 w-8" />
                    <th className="bg-base-200/50">Name</th>
                    <th className="bg-base-200/50">Title</th>
                    <th className="bg-base-200/50">Company</th>
                    <th className="bg-base-200/50">Domain</th>
                    <th className="bg-base-200/50">Email</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i} className="border-base-200">
                      <td className="align-top w-8">
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs btn-square text-base-content/50"
                          title="Remove row"
                          disabled={busy || rows.length <= 1}
                          onClick={() => removeRow(i)}
                          aria-label="Remove row"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </td>
                      <td className="align-top p-1">
                        <input
                          className="input input-bordered input-sm w-full min-w-[100px]"
                          value={row.name}
                          onChange={(e) => setRow(i, { name: e.target.value })}
                          disabled={busy}
                        />
                      </td>
                      <td className="align-top p-1">
                        <input
                          className="input input-bordered input-sm w-full min-w-[100px]"
                          value={row.title}
                          onChange={(e) => setRow(i, { title: e.target.value })}
                          disabled={busy}
                        />
                      </td>
                      <td className="align-top p-1">
                        <input
                          className="input input-bordered input-sm w-full min-w-[100px]"
                          value={row.company}
                          onChange={(e) => setRow(i, { company: e.target.value })}
                          disabled={busy}
                        />
                      </td>
                      <td className="align-top p-1">
                        <input
                          className="input input-bordered input-sm w-full min-w-[88px]"
                          value={row.domain}
                          onChange={(e) => setRow(i, { domain: e.target.value })}
                          disabled={busy}
                          placeholder="optional"
                        />
                      </td>
                      <td className="align-top p-1">
                        <input
                          type="email"
                          className="input input-bordered input-sm w-full min-w-[140px]"
                          value={row.email}
                          onChange={(e) => setRow(i, { email: e.target.value })}
                          disabled={busy}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-base-content/50 mt-2">
              Rows without an email are ignored. Add multiple rows, then save the list.
            </p>
          </div>

          {error ? (
            <div role="alert" className="text-sm text-error">
              {error}
            </div>
          ) : null}
        </div>

        <div className="modal-action">
          <button type="button" className="btn btn-ghost" onClick={close} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary gap-1.5" onClick={() => void handleSave()} disabled={busy}>
            {busy ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                Saving…
              </>
            ) : (
              <>
                <ListPlus className="size-4 shrink-0" aria-hidden />
                Save list
              </>
            )}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="submit" aria-label="Close" disabled={busy} />
      </form>
    </dialog>
  );
}

function AddContactsToListDialog({
  dialogRef,
  openVersion,
  list,
  updateList,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  openVersion: number;
  list: SavedEmailList;
  updateList: (next: SavedEmailList) => Promise<AddListResult>;
}) {
  const [rows, setRows] = useState<CustomListDraftRow[]>(() => [emptyCustomRow()]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setRows([emptyCustomRow()]);
    setError("");
    setBusy(false);
  }, [openVersion, list.id]);

  const close = () => dialogRef.current?.close();

  const setRow = useCallback((index: number, patch: Partial<CustomListDraftRow>) => {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }, []);

  const addRow = useCallback(() => {
    setRows((prev) => [...prev, emptyCustomRow()]);
  }, []);

  const removeRow = useCallback((index: number) => {
    setRows((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  }, []);

  const handleSave = useCallback(async () => {
    const draftLeads: LeadRow[] = rows
      .map((r) => ({
        id: newLeadId(),
        name: r.name.trim(),
        title: r.title.trim(),
        company: r.company.trim(),
        domain: r.domain.trim() || undefined,
        email: r.email.trim(),
      }))
      .filter((l) => l.email.length > 0);

    if (draftLeads.length === 0) {
      setError("Add at least one contact with an email address.");
      return;
    }

    const { next, added, skippedDuplicates } = mergeLeadsIntoList(list, draftLeads);
    if (added === 0) {
      setError(
        skippedDuplicates > 0
          ? "Every email you entered is already on this list."
          : "No new contacts to add.",
      );
      return;
    }

    setBusy(true);
    setError("");
    const result = await updateList(next);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    close();
  }, [rows, list, updateList]);

  return (
    <dialog ref={dialogRef} className="modal" onClose={() => setBusy(false)}>
      <div className="modal-box max-w-4xl w-[min(100vw-2rem,56rem)] max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UserPlus className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-semibold text-lg">Add contacts</h2>
              <p className="text-xs text-base-content/55 mt-0.5">
                Append to &ldquo;{list.name}&rdquo;. Duplicate emails are skipped.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            className="btn btn-sm btn-circle btn-ghost shrink-0 -mt-1 -mr-1"
            aria-label="Close"
            disabled={busy}
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm font-medium">New contacts</span>
              <button type="button" className="btn btn-ghost btn-sm gap-1" onClick={addRow} disabled={busy}>
                <Plus className="size-4" aria-hidden />
                Add row
              </button>
            </div>
            <div className="overflow-x-auto rounded-lg border border-base-300">
              <table className="table table-sm w-full min-w-[640px]">
                <thead>
                  <tr className="text-xs uppercase tracking-wide text-base-content/50">
                    <th className="bg-base-200/50 w-8" />
                    <th className="bg-base-200/50">Name</th>
                    <th className="bg-base-200/50">Title</th>
                    <th className="bg-base-200/50">Company</th>
                    <th className="bg-base-200/50">Domain</th>
                    <th className="bg-base-200/50">Email</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i} className="border-base-200">
                      <td className="align-top w-8">
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs btn-square text-base-content/50"
                          title="Remove row"
                          disabled={busy || rows.length <= 1}
                          onClick={() => removeRow(i)}
                          aria-label="Remove row"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </td>
                      <td className="align-top p-1">
                        <input
                          className="input input-bordered input-sm w-full min-w-[100px]"
                          value={row.name}
                          onChange={(e) => setRow(i, { name: e.target.value })}
                          disabled={busy}
                        />
                      </td>
                      <td className="align-top p-1">
                        <input
                          className="input input-bordered input-sm w-full min-w-[100px]"
                          value={row.title}
                          onChange={(e) => setRow(i, { title: e.target.value })}
                          disabled={busy}
                        />
                      </td>
                      <td className="align-top p-1">
                        <input
                          className="input input-bordered input-sm w-full min-w-[100px]"
                          value={row.company}
                          onChange={(e) => setRow(i, { company: e.target.value })}
                          disabled={busy}
                        />
                      </td>
                      <td className="align-top p-1">
                        <input
                          className="input input-bordered input-sm w-full min-w-[88px]"
                          value={row.domain}
                          onChange={(e) => setRow(i, { domain: e.target.value })}
                          disabled={busy}
                          placeholder="optional"
                        />
                      </td>
                      <td className="align-top p-1">
                        <input
                          type="email"
                          className="input input-bordered input-sm w-full min-w-[140px]"
                          value={row.email}
                          onChange={(e) => setRow(i, { email: e.target.value })}
                          disabled={busy}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-base-content/50 mt-2">
              Rows without an email are ignored.
            </p>
          </div>

          {error ? (
            <div role="alert" className="text-sm text-error">
              {error}
            </div>
          ) : null}
        </div>

        <div className="modal-action">
          <button type="button" className="btn btn-ghost" onClick={close} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary gap-1.5" onClick={() => void handleSave()} disabled={busy}>
            {busy ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                Saving…
              </>
            ) : (
              <>
                <UserPlus className="size-4 shrink-0" aria-hidden />
                Add to list
              </>
            )}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="submit" aria-label="Close" disabled={busy} />
      </form>
    </dialog>
  );
}

function ListCard({
  list,
  onRemove,
  storageLabel,
  signedIn,
  onListUpdated,
  updateList,
}: {
  list: SavedEmailList;
  onRemove: (id: string) => Promise<boolean>;
  storageLabel: string;
  signedIn: boolean;
  onListUpdated: (list: SavedEmailList) => void;
  updateList: (next: SavedEmailList) => Promise<AddListResult>;
}) {
  const [open, setOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const removeDialogRef = useRef<HTMLDialogElement>(null);
  const addContactsDialogRef = useRef<HTMLDialogElement>(null);
  const [addContactsOpenVersion, setAddContactsOpenVersion] = useState(0);
  const selectAllRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { includedListIds, setIncludedListIds, ready: campaignReady } = useCampaignOutreach();

  const openAddContactsDialog = useCallback(() => {
    setAddContactsOpenVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    if (addContactsOpenVersion === 0) return;
    const el = addContactsDialogRef.current;
    if (!el?.open) {
      el?.showModal();
    }
  }, [addContactsOpenVersion]);

  const leadIdsWithEmail = useMemo(
    () => list.leads.filter((l) => l.email.trim().length > 0).map((l) => l.id),
    [list.leads],
  );

  const verifiedSafeCount = useMemo(() => countVerifiedSafeLeads(list.leads), [list.leads]);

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

  const handleSendToCampaign = useCallback(() => {
    if (!signedIn || !campaignReady || verifiedSafeCount === 0) return;
    if (!includedListIds.includes(list.id)) {
      setIncludedListIds([...includedListIds, list.id]);
    }
    router.push("/dashboard/bulk-tools");
  }, [
    signedIn,
    campaignReady,
    verifiedSafeCount,
    list.id,
    includedListIds,
    setIncludedListIds,
    router,
  ]);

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
                Sign in to use the email verifier.
              </span>
            ) : (
              <>
                <span className="max-w-[100px] truncate text-[11px] text-base-content/55 sm:max-w-none sm:text-xs">
                  {selected.size > 0 ? `${selected.size} selected` : "Select rows"}
                </span>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm gap-1.5"
                    disabled={verifyBusy || selected.size === 0 || leadIdsWithEmail.length === 0}
                    title="Select contacts in the table (or click a row), then run email verification."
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
                  {verifiedSafeCount > 0 ? (
                    <button
                      type="button"
                      className="btn btn-outline btn-primary btn-sm gap-1.5"
                      disabled={!campaignReady}
                      title="Attach this list to your active campaign and open Campaign setup. Only contacts marked Valid (safe to send) are counted for outreach."
                      onClick={() => handleSendToCampaign()}
                    >
                      <Send className="size-4 shrink-0" aria-hidden />
                      Send to campaign
                    </button>
                  ) : null}
                </div>
              </>
            )}
          </div>
        ) : null}
      </div>

      {open && (
        <div className="border-t border-base-200 px-4 py-3 bg-base-200/20">
          <p className="text-xs text-base-content/55 mb-2">
            Click a row or use checkboxes to select contacts. Verify runs the email verifier on your selection (max 40 per run).
            Status appears in the table when complete. Send to campaign appears in the header once at least one contact
            is marked Valid (safe to send).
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
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              className="btn btn-outline btn-sm btn-primary gap-1.5 self-start"
              onClick={openAddContactsDialog}
            >
              <UserPlus className="size-4" aria-hidden />
              Add contacts
            </button>
            <button type="button" className="btn btn-outline btn-sm btn-error gap-1.5 sm:ml-auto" onClick={openRemove}>
              <Trash2 className="size-4" aria-hidden />
              Delete list
            </button>
          </div>
        </div>
      )}

      <AddContactsToListDialog
        dialogRef={addContactsDialogRef}
        openVersion={addContactsOpenVersion}
        list={list}
        updateList={updateList}
      />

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
  const { lists, ready, addList, removeList, replaceList, updateList, syncError, clearSyncError } =
    useSavedEmailLists();

  const customListDialogRef = useRef<HTMLDialogElement>(null);
  const [customListOpenVersion, setCustomListOpenVersion] = useState(0);

  const openCustomListDialog = useCallback(() => {
    setCustomListOpenVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    if (customListOpenVersion === 0) return;
    const el = customListDialogRef.current;
    if (!el?.open) {
      el?.showModal();
    }
  }, [customListOpenVersion]);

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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-base-content">Lists</h1>
            <p className="text-sm text-base-content/60 mt-2 max-w-3xl">
              {introCopy}{" "}
              Open <strong className="font-medium text-base-content/75">Find Sponsors</strong>, select contacts, then{" "}
              <strong className="font-medium text-base-content/75">Add to list</strong> to name and save a list, or{" "}
              <strong className="font-medium text-base-content/75">make a custom list</strong> below.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary gap-2 shrink-0 self-start"
            onClick={openCustomListDialog}
            disabled={!ready}
          >
            <ListPlus className="size-5 shrink-0" aria-hidden />
            Make custom list
          </button>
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
              select rows, and use <strong className="text-base-content/80">Add to list</strong> to save them here—or
              build one manually.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-outline gap-2 mt-5"
              onClick={openCustomListDialog}
            >
              <ListPlus className="size-5 shrink-0" aria-hidden />
              Make custom list
            </button>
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
                updateList={updateList}
              />
            ))}
          </div>
        )}
      </div>
      <MakeCustomListDialog
        dialogRef={customListDialogRef}
        openVersion={customListOpenVersion}
        addList={addList}
      />
      <div className="h-16 md:h-20" aria-hidden />
    </div>
  );
}
