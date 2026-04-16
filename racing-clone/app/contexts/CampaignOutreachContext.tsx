"use client";

import { useAuth } from "@clerk/nextjs";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_CAMPAIGN_BODY,
  DEFAULT_CAMPAIGN_SUBJECT,
  defaultCampaignState,
  type CampaignEmailAttachment,
  type CampaignOutreachState,
  type OutreachCampaignRow,
} from "@/app/types/campaignOutreach";
import {
  normalizeCampaignName,
  normalizeCampaignPayload,
  normalizeOutreachCampaignRow,
} from "@/app/lib/validators/campaignOutreach";
import { getEmailTemplatePresetById } from "@/app/lib/campaignOutreach/emailTemplatePresets";

export {
  DEFAULT_CAMPAIGN_BODY,
  DEFAULT_CAMPAIGN_SUBJECT,
  type CampaignEmailAttachment,
  type CampaignOutreachState,
  type OutreachCampaignRow,
} from "@/app/types/campaignOutreach";

const STORAGE_KEY = "Sponsorfi_campaign_outreach_v2";

type CampaignStore = {
  campaigns: OutreachCampaignRow[];
  activeCampaignId: string | null;
};

function newCampaignId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `camp_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function makeCampaignRow(name = "Campaign"): OutreachCampaignRow {
  return {
    id: newCampaignId(),
    name: normalizeCampaignName(name),
    isActive: true,
    payload: defaultCampaignState(),
    updatedAt: new Date().toISOString(),
  };
}

function hasMeaningfulCampaignData(payload: CampaignOutreachState): boolean {
  return (
    payload.includedListIds.length > 0 ||
    payload.senderAccountId !== null ||
    payload.templateSubject !== DEFAULT_CAMPAIGN_SUBJECT ||
    payload.templateBody !== DEFAULT_CAMPAIGN_BODY ||
    payload.templateAttachment !== null ||
    payload.selectedPresetId !== null ||
    payload.outreachLive === true
  );
}

function buildSafeStore(raw: unknown): CampaignStore {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    const row = makeCampaignRow("Campaign");
    return { campaigns: [row], activeCampaignId: row.id };
  }
  const o = raw as Record<string, unknown>;
  const campaignsRaw = o.campaigns;
  const activeRaw = o.activeCampaignId;
  const campaigns =
    Array.isArray(campaignsRaw) && campaignsRaw.length > 0
      ? campaignsRaw
          .map((c) => {
            if (!c || typeof c !== "object" || Array.isArray(c)) return null;
            const row = c as Record<string, unknown>;
            const id = typeof row.id === "string" ? row.id : null;
            if (!id) return null;
            return normalizeOutreachCampaignRow({
              id,
              name: normalizeCampaignName(row.name),
              is_active: row.isActive !== false,
              payload: row.payload,
              updated_at: typeof row.updatedAt === "string" ? row.updatedAt : null,
            });
          })
          .filter((x): x is OutreachCampaignRow => Boolean(x))
      : [];
  if (campaigns.length === 0) {
    const row = makeCampaignRow("Campaign");
    return { campaigns: [row], activeCampaignId: row.id };
  }
  const activeCampaignId =
    typeof activeRaw === "string" && campaigns.some((c) => c.id === activeRaw)
      ? activeRaw
      : campaigns[0].id;
  return { campaigns, activeCampaignId };
}

function loadFromStorage(): CampaignStore {
  if (typeof window === "undefined") return buildSafeStore(null);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildSafeStore(null);
    const parsed: unknown = JSON.parse(raw);
    return buildSafeStore(parsed);
  } catch {
    return buildSafeStore(null);
  }
}

function persistLocal(state: CampaignStore) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* quota */
  }
}

type CampaignOutreachContextValue = {
  campaigns: OutreachCampaignRow[];
  activeCampaignId: string | null;
  activeCampaignName: string;
  hasActiveCampaign: boolean;
  includedListIds: string[];
  senderAccountId: string | null;
  templateSubject: string;
  templateBody: string;
  selectedPresetId: string | null;
  templateAttachment: CampaignEmailAttachment | null;
  racingTeamName: string;
  racingSeason: string;
  outreachLive: boolean;
  ready: boolean;
  setActiveCampaignId: (id: string) => void;
  createCampaign: (name?: string) => string;
  removeCampaign: (id: string) => void;
  renameCampaign: (id: string, name: string) => void;
  setIncludedListIds: (ids: string[]) => void;
  toggleListIncluded: (listId: string) => void;
  setSenderAccountId: (id: string | null) => void;
  setTemplateSubject: (s: string) => void;
  setTemplateBody: (s: string) => void;
  setRacingTeamName: (s: string) => void;
  setRacingSeason: (s: string) => void;
  applyEmailTemplatePreset: (presetId: string) => void;
  setTemplateAttachment: (attachment: CampaignEmailAttachment | null) => void;
  resetTemplateToDefaults: () => void;
  /** Persist immediately: set outreachLive on the active campaign and PUT /api/me/campaign-outreach. */
  setActiveCampaignOutreachLive: (live: boolean) => Promise<{ ok: boolean; error?: string }>;
  /** Set live flag on a specific campaign by id (e.g. disable from Active campaigns list). */
  setOutreachLiveForCampaign: (
    campaignId: string,
    live: boolean,
  ) => Promise<{ ok: boolean; error?: string }>;
  /** Reload campaigns from the API (e.g. after a send updates `sentRecipientEmails` on the server). */
  refreshCampaignsFromServer: () => Promise<void>;
};

const CampaignOutreachContext = createContext<CampaignOutreachContextValue | null>(null);

export function CampaignOutreachProvider({ children }: { children: ReactNode }) {
  const { userId, isLoaded } = useAuth();
  const [ready, setReady] = useState(false);
  const [store, setStore] = useState<CampaignStore>(() => buildSafeStore(null));
  const bootstrapped = useRef(false);
  const lastPersistedJson = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;
    bootstrapped.current = false;

    if (userId) {
      setReady(false);
      setStore(buildSafeStore(null));
      lastPersistedJson.current = null;
    }

    (async () => {
      if (!userId) {
        const local = loadFromStorage();
        if (!cancelled) {
          setStore(local);
          lastPersistedJson.current = JSON.stringify(local);
          bootstrapped.current = true;
          setReady(true);
        }
        return;
      }

      try {
        const r = await fetch("/api/me/campaign-outreach");
        const data: unknown = await r.json().catch(() => ({}));

        let next: CampaignStore;
        if (
          r.ok &&
          data &&
          typeof data === "object" &&
          "campaigns" in data &&
          Array.isArray((data as { campaigns?: unknown }).campaigns)
        ) {
          const campaignsRaw = (data as { campaigns: unknown[] }).campaigns;
          const activeCampaignIdRaw = (data as { activeCampaignId?: unknown }).activeCampaignId;
          const campaigns = campaignsRaw
            .map((c) => {
              if (!c || typeof c !== "object" || Array.isArray(c)) return null;
              const row = c as Record<string, unknown>;
              if (typeof row.id !== "string") return null;
              return normalizeOutreachCampaignRow({
                id: row.id,
                name: row.name as string,
                is_active: row.isActive !== false,
                payload: row.payload,
                updated_at: typeof row.updatedAt === "string" ? row.updatedAt : null,
              });
            })
            .filter((x): x is OutreachCampaignRow => Boolean(x));

          if (campaigns.length > 0) {
            next = {
              campaigns,
              activeCampaignId:
                typeof activeCampaignIdRaw === "string" &&
                campaigns.some((c) => c.id === activeCampaignIdRaw)
                  ? activeCampaignIdRaw
                  : campaigns[0].id,
            };
          } else {
            const local = loadFromStorage();
            const localActive = local.campaigns.find((c) => c.id === local.activeCampaignId) ?? null;
            if (localActive && hasMeaningfulCampaignData(localActive.payload)) {
              const saveBody = {
                campaigns: local.campaigns.map((c) => ({
                  id: c.id,
                  name: c.name,
                  isActive: c.isActive,
                  payload: c.payload,
                  updatedAt: c.updatedAt,
                })),
                activeCampaignId: local.activeCampaignId,
              };
              await fetch("/api/me/campaign-outreach", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(saveBody),
              });
              next = local;
            } else {
              const row = makeCampaignRow("Campaign");
              next = { campaigns: [row], activeCampaignId: row.id };
            }
          }
        } else {
          next = loadFromStorage();
        }

        if (!cancelled) {
          setStore(next);
          lastPersistedJson.current = JSON.stringify(next);
          bootstrapped.current = true;
          setReady(true);
        }
      } catch {
        if (!cancelled) {
          const local = loadFromStorage();
          setStore(local);
          lastPersistedJson.current = JSON.stringify(local);
          bootstrapped.current = true;
          setReady(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, userId]);

  useEffect(() => {
    setStore((prev) => buildSafeStore(prev));
  }, []);

  useEffect(() => {
    if (!ready || !bootstrapped.current) return;

    if (!userId) {
      persistLocal(store);
      return;
    }

    const json = JSON.stringify(store);
    if (lastPersistedJson.current === json) return;

    const t = setTimeout(() => {
      void (async () => {
        try {
          const payload = {
            campaigns: store.campaigns.map((c) => ({
              id: c.id,
              name: c.name,
              isActive: c.isActive,
              payload: c.payload,
              updatedAt: c.updatedAt,
            })),
            activeCampaignId: store.activeCampaignId,
          };
          const r = await fetch("/api/me/campaign-outreach", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (r.ok) {
            lastPersistedJson.current = json;
          }
        } catch {
          /* retry on next edit */
        }
      })();
    }, 450);

    return () => clearTimeout(t);
  }, [store, ready, userId]);

  const activeCampaign = useMemo(() => {
    return store.campaigns.find((c) => c.id === store.activeCampaignId) ?? null;
  }, [store.activeCampaignId, store.campaigns]);

  const updateActivePayload = useCallback((updater: (p: CampaignOutreachState) => CampaignOutreachState) => {
    setStore((s) => {
      const activeId = s.activeCampaignId;
      if (!activeId) return s;
      return {
        ...s,
        campaigns: s.campaigns.map((c) =>
          c.id === activeId
            ? {
                ...c,
                payload: updater(c.payload),
                updatedAt: new Date().toISOString(),
              }
            : c,
        ),
      };
    });
  }, []);

  const setActiveCampaignId = useCallback((id: string) => {
    setStore((s) => {
      if (!s.campaigns.some((c) => c.id === id)) return s;
      return { ...s, activeCampaignId: id };
    });
  }, []);

  const createCampaign = useCallback((name?: string) => {
    const row = makeCampaignRow(name || `Campaign ${new Date().toLocaleDateString()}`);
    setStore((s) => ({
      campaigns: [row, ...s.campaigns],
      activeCampaignId: row.id,
    }));
    return row.id;
  }, []);

  const removeCampaign = useCallback((id: string) => {
    setStore((s) => {
      if (s.campaigns.length <= 1) return s;
      const campaigns = s.campaigns.filter((c) => c.id !== id);
      if (campaigns.length === s.campaigns.length) return s;
      const activeCampaignId =
        s.activeCampaignId === id ? campaigns[0]?.id ?? null : s.activeCampaignId;
      return { campaigns, activeCampaignId };
    });
  }, []);

  const renameCampaign = useCallback((id: string, name: string) => {
    setStore((s) => ({
      ...s,
      campaigns: s.campaigns.map((c) =>
        c.id === id
          ? {
              ...c,
              name: normalizeCampaignName(name, c.name),
              updatedAt: new Date().toISOString(),
            }
          : c,
      ),
    }));
  }, []);

  const setIncludedListIds = useCallback((ids: string[]) => {
    updateActivePayload((p) => ({ ...p, includedListIds: ids }));
  }, [updateActivePayload]);

  const toggleListIncluded = useCallback((listId: string) => {
    updateActivePayload((p) => {
      const has = p.includedListIds.includes(listId);
      return {
        ...p,
        includedListIds: has
          ? p.includedListIds.filter((id) => id !== listId)
          : [...p.includedListIds, listId],
      };
    });
  }, [updateActivePayload]);

  const setSenderAccountId = useCallback((id: string | null) => {
    updateActivePayload((p) => ({ ...p, senderAccountId: id }));
  }, [updateActivePayload]);

  const setTemplateSubject = useCallback((templateSubject: string) => {
    updateActivePayload((p) => ({
      ...p,
      templateSubject,
      selectedPresetId: null,
    }));
  }, [updateActivePayload]);

  const setTemplateBody = useCallback((templateBody: string) => {
    updateActivePayload((p) => ({
      ...p,
      templateBody,
      selectedPresetId: null,
    }));
  }, [updateActivePayload]);

  const setRacingTeamName = useCallback((racingTeamName: string) => {
    updateActivePayload((p) => ({ ...p, racingTeamName: racingTeamName.slice(0, 120) }));
  }, [updateActivePayload]);

  const setRacingSeason = useCallback((racingSeason: string) => {
    updateActivePayload((p) => ({ ...p, racingSeason: racingSeason.trim().slice(0, 40) }));
  }, [updateActivePayload]);

  const applyEmailTemplatePreset = useCallback((presetId: string) => {
    const preset = getEmailTemplatePresetById(presetId);
    if (!preset) return;
    updateActivePayload((p) => ({
      ...p,
      templateSubject: preset.templateSubject,
      templateBody: preset.templateBody,
      selectedPresetId: preset.id,
    }));
  }, [updateActivePayload]);

  const setTemplateAttachment = useCallback((attachment: CampaignEmailAttachment | null) => {
    updateActivePayload((p) => ({ ...p, templateAttachment: attachment }));
  }, [updateActivePayload]);

  const resetTemplateToDefaults = useCallback(() => {
    updateActivePayload((p) => ({
      ...p,
      templateSubject: DEFAULT_CAMPAIGN_SUBJECT,
      templateBody: DEFAULT_CAMPAIGN_BODY,
      selectedPresetId: null,
      templateAttachment: null,
    }));
  }, [updateActivePayload]);

  const refreshCampaignsFromServer = useCallback(async () => {
    if (!userId) return;
    try {
      const r = await fetch("/api/me/campaign-outreach");
      const data: unknown = await r.json().catch(() => ({}));
      if (
        !r.ok ||
        !data ||
        typeof data !== "object" ||
        !("campaigns" in data) ||
        !Array.isArray((data as { campaigns?: unknown }).campaigns)
      ) {
        return;
      }
      const campaignsRaw = (data as { campaigns: unknown[] }).campaigns;
      const activeCampaignIdRaw = (data as { activeCampaignId?: unknown }).activeCampaignId;
      const campaigns = campaignsRaw
        .map((c) => {
          if (!c || typeof c !== "object" || Array.isArray(c)) return null;
          const row = c as Record<string, unknown>;
          if (typeof row.id !== "string") return null;
          return normalizeOutreachCampaignRow({
            id: row.id,
            name: row.name as string,
            is_active: row.isActive !== false,
            payload: row.payload,
            updated_at: typeof row.updatedAt === "string" ? row.updatedAt : null,
          });
        })
        .filter((x): x is OutreachCampaignRow => Boolean(x));
      if (campaigns.length === 0) return;
      const next: CampaignStore = {
        campaigns,
        activeCampaignId:
          typeof activeCampaignIdRaw === "string" &&
          campaigns.some((c) => c.id === activeCampaignIdRaw)
            ? activeCampaignIdRaw
            : campaigns[0].id,
      };
      setStore(next);
      lastPersistedJson.current = JSON.stringify(next);
    } catch {
      /* noop */
    }
  }, [userId]);

  const setOutreachLiveForCampaign = useCallback(
    async (campaignId: string, live: boolean): Promise<{ ok: boolean; error?: string }> => {
      if (!store.campaigns.some((c) => c.id === campaignId)) {
        return { ok: false, error: "Campaign not found." };
      }
      const nextStore: CampaignStore = {
        ...store,
        campaigns: store.campaigns.map((c) =>
          c.id === campaignId
            ? {
                ...c,
                payload: { ...c.payload, outreachLive: live },
                updatedAt: new Date().toISOString(),
              }
            : c,
        ),
      };
      setStore(nextStore);

      if (!userId) {
        try {
          lastPersistedJson.current = JSON.stringify(nextStore);
          persistLocal(nextStore);
        } catch {
          /* noop */
        }
        return { ok: true };
      }

      try {
        const putBody = {
          campaigns: nextStore.campaigns.map((c) => ({
            id: c.id,
            name: c.name,
            isActive: c.isActive,
            payload: c.payload,
            updatedAt: c.updatedAt,
          })),
          activeCampaignId: nextStore.activeCampaignId,
        };
        const r = await fetch("/api/me/campaign-outreach", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(putBody),
        });
        if (!r.ok) {
          const err = await r.json().catch(() => ({}));
          return {
            ok: false,
            error: typeof (err as { error?: unknown }).error === "string"
              ? (err as { error: string }).error
              : "Could not save campaign.",
          };
        }
        lastPersistedJson.current = JSON.stringify(nextStore);
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error while saving." };
      }
    },
    [store, userId],
  );

  const setActiveCampaignOutreachLive = useCallback(
    async (live: boolean): Promise<{ ok: boolean; error?: string }> => {
      const activeId = store.activeCampaignId;
      if (!activeId) {
        return { ok: false, error: "No campaign selected." };
      }
      return setOutreachLiveForCampaign(activeId, live);
    },
    [store.activeCampaignId, setOutreachLiveForCampaign],
  );

  const activePayload = activeCampaign?.payload ?? defaultCampaignState();

  const value = useMemo(
    () => ({
      campaigns: store.campaigns,
      activeCampaignId: store.activeCampaignId,
      activeCampaignName: activeCampaign?.name ?? "Campaign",
      hasActiveCampaign: Boolean(activeCampaign),
      includedListIds: activePayload.includedListIds,
      senderAccountId: activePayload.senderAccountId,
      templateSubject: activePayload.templateSubject,
      templateBody: activePayload.templateBody,
      selectedPresetId: activePayload.selectedPresetId,
      templateAttachment: activePayload.templateAttachment,
      racingTeamName: activePayload.racingTeamName,
      racingSeason: activePayload.racingSeason,
      outreachLive: activePayload.outreachLive,
      ready,
      setActiveCampaignId,
      createCampaign,
      removeCampaign,
      renameCampaign,
      setIncludedListIds,
      toggleListIncluded,
      setSenderAccountId,
      setTemplateSubject,
      setTemplateBody,
      setRacingTeamName,
      setRacingSeason,
      applyEmailTemplatePreset,
      setTemplateAttachment,
      resetTemplateToDefaults,
      setActiveCampaignOutreachLive,
      setOutreachLiveForCampaign,
      refreshCampaignsFromServer,
    }),
    [
      store.campaigns,
      store.activeCampaignId,
      activeCampaign,
      activePayload,
      ready,
      setActiveCampaignId,
      createCampaign,
      removeCampaign,
      renameCampaign,
      setIncludedListIds,
      toggleListIncluded,
      setSenderAccountId,
      setTemplateSubject,
      setTemplateBody,
      setRacingTeamName,
      setRacingSeason,
      applyEmailTemplatePreset,
      setTemplateAttachment,
      resetTemplateToDefaults,
      setActiveCampaignOutreachLive,
      setOutreachLiveForCampaign,
      refreshCampaignsFromServer,
    ],
  );

  return (
    <CampaignOutreachContext.Provider value={value}>{children}</CampaignOutreachContext.Provider>
  );
}

export function useCampaignOutreach() {
  const ctx = useContext(CampaignOutreachContext);
  if (!ctx) {
    throw new Error("useCampaignOutreach must be used within CampaignOutreachProvider");
  }
  return ctx;
}
