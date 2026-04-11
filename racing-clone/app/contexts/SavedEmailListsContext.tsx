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
import type { LeadRow, SavedEmailList } from "@/app/types/emailList";
import { isSavedEmailList } from "@/app/lib/validators/emailList";

const STORAGE_KEY = "Sponsorfi_saved_email_lists_v1";

function loadFromStorage(): SavedEmailList[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isSavedEmailList);
  } catch {
    return [];
  }
}

/** Only for signed-out / offline mode — never mix with another user's server data. */
function persistLocalOnly(lists: SavedEmailList[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
  } catch {
    /* ignore quota */
  }
}

export type AddListResult = { ok: true } | { ok: false; error: string };

type SavedEmailListsContextValue = {
  lists: SavedEmailList[];
  ready: boolean;
  /** Last add/remove error for signed-in users (empty when ok). */
  syncError: string | null;
  addList: (name: string, leads: LeadRow[]) => Promise<AddListResult>;
  removeList: (id: string) => Promise<boolean>;
  /** Merge a list returned from the server (e.g. after email verification). */
  replaceList: (list: SavedEmailList) => void;
  /** Persist an updated list (same id) — e.g. after adding contacts. */
  updateList: (list: SavedEmailList) => Promise<AddListResult>;
  clearSyncError: () => void;
};

const SavedEmailListsContext = createContext<SavedEmailListsContextValue | null>(null);

export function SavedEmailListsProvider({ children }: { children: ReactNode }) {
  const { userId, isLoaded } = useAuth();
  const [lists, setLists] = useState<SavedEmailList[]>([]);
  const [ready, setReady] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const clearSyncError = useCallback(() => setSyncError(null), []);

  useEffect(() => {
    if (!isLoaded) return;

    if (!userId) {
      setLists(loadFromStorage());
      setSyncError(null);
      setReady(true);
      return;
    }

    let cancelled = false;
    setReady(false);
    setLists([]);
    setSyncError(null);

    (async () => {
      try {
        const r = await fetch("/api/me/email-lists");
        if (!r.ok) {
          if (!cancelled) {
            setSyncError("Could not load your saved lists from the server.");
            setLists([]);
            setReady(true);
          }
          return;
        }

        const data = (await r.json()) as { lists?: unknown };
        const raw = data.lists;
        let next = Array.isArray(raw) ? raw.filter(isSavedEmailList) : [];

        if (next.length === 0 && !cancelled) {
          const local = loadFromStorage();
          if (local.length > 0) {
            for (const list of local) {
              if (cancelled) break;
              const up = await fetch("/api/me/email-lists", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ list }),
              });
              if (!up.ok) break;
            }
            if (!cancelled) {
              try {
                localStorage.removeItem(STORAGE_KEY);
              } catch {
                /* ignore */
              }
              const r2 = await fetch("/api/me/email-lists");
              if (r2.ok) {
                const d2 = (await r2.json()) as { lists?: unknown };
                if (Array.isArray(d2.lists)) {
                  next = d2.lists.filter(isSavedEmailList);
                }
              }
            }
          }
        }

        if (!cancelled) {
          setLists(next);
          setReady(true);
        }
      } catch {
        if (!cancelled) {
          setSyncError("Network error loading lists.");
          setLists([]);
          setReady(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, userId]);

  useEffect(() => {
    if (!ready) return;
    if (userId) return;
    persistLocalOnly(lists);
  }, [lists, ready, userId]);

  const addList = useCallback(
    async (name: string, leads: LeadRow[]): Promise<AddListResult> => {
      const trimmed = name.trim();
      if (!trimmed || leads.length === 0) {
        return { ok: false, error: "Invalid list name or no contacts." };
      }

      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `list-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      const item: SavedEmailList = {
        id,
        name: trimmed,
        createdAt: new Date().toISOString(),
        leads: leads.map((l) => ({ ...l })),
      };

      if (!userId) {
        setLists((prev) => [item, ...prev]);
        setSyncError(null);
        return { ok: true };
      }

      setSyncError(null);
      try {
        const r = await fetch("/api/me/email-lists", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ list: item }),
        });
        if (r.ok) {
          const body = (await r.json()) as { list?: unknown };
          if (body.list && isSavedEmailList(body.list)) {
            const saved = body.list;
            setLists((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
            return { ok: true };
          }
        }
        const errBody = (await r.json().catch(() => ({}))) as { error?: string };
        const msg = errBody.error ?? "Could not save list to your account.";
        setSyncError(msg);
        return { ok: false, error: msg };
      } catch {
        const msg = "Network error while saving the list.";
        setSyncError(msg);
        return { ok: false, error: msg };
      }
    },
    [userId],
  );

  const removeList = useCallback(
    async (id: string): Promise<boolean> => {
      if (!userId) {
        setLists((prev) => prev.filter((l) => l.id !== id));
        setSyncError(null);
        return true;
      }

      setSyncError(null);
      try {
        const r = await fetch(`/api/me/email-lists/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        if (r.ok) {
          setLists((prev) => prev.filter((l) => l.id !== id));
          return true;
        }
        const errBody = (await r.json().catch(() => ({}))) as { error?: string };
        const msg = errBody.error ?? "Could not delete that list.";
        setSyncError(msg);
        return false;
      } catch {
        const msg = "Network error while deleting the list.";
        setSyncError(msg);
        return false;
      }
    },
    [userId],
  );

  const replaceList = useCallback((list: SavedEmailList) => {
    setLists((prev) => {
      const i = prev.findIndex((l) => l.id === list.id);
      if (i < 0) return [list, ...prev];
      const next = [...prev];
      next[i] = list;
      return next;
    });
  }, []);

  const updateList = useCallback(
    async (list: SavedEmailList): Promise<AddListResult> => {
      if (!isSavedEmailList(list)) {
        return { ok: false, error: "Invalid list data." };
      }
      if (list.leads.length === 0) {
        return { ok: false, error: "List must have at least one contact." };
      }

      if (!userId) {
        replaceList(list);
        setSyncError(null);
        return { ok: true };
      }

      setSyncError(null);
      try {
        const r = await fetch("/api/me/email-lists", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ list }),
        });
        if (r.ok) {
          const body = (await r.json()) as { list?: unknown };
          if (body.list && isSavedEmailList(body.list)) {
            replaceList(body.list);
            return { ok: true };
          }
        }
        const errBody = (await r.json().catch(() => ({}))) as { error?: string };
        const msg = errBody.error ?? "Could not update list.";
        setSyncError(msg);
        return { ok: false, error: msg };
      } catch {
        const msg = "Network error while updating the list.";
        setSyncError(msg);
        return { ok: false, error: msg };
      }
    },
    [userId, replaceList],
  );

  const value = useMemo(
    () => ({
      lists,
      ready,
      syncError,
      addList,
      removeList,
      replaceList,
      updateList,
      clearSyncError,
    }),
    [lists, ready, syncError, addList, removeList, replaceList, updateList, clearSyncError],
  );

  return (
    <SavedEmailListsContext.Provider value={value}>{children}</SavedEmailListsContext.Provider>
  );
}

export function useSavedEmailLists() {
  const ctx = useContext(SavedEmailListsContext);
  if (!ctx) {
    throw new Error("useSavedEmailLists must be used within SavedEmailListsProvider");
  }
  return ctx;
}
