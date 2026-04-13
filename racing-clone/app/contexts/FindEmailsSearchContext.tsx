"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { LeadRow } from "@/app/types/emailList";

export type FindSponsorsSearchParams = {
  city: string;
  zipCode: string;
  businessType: string;
};

type FindEmailsSearchContextValue = {
  searchNonce: number;
  lastSearchParams: FindSponsorsSearchParams | null;
  requestSearch: (params: FindSponsorsSearchParams) => void;
  searching: boolean;
  setSearching: (value: boolean) => void;
  /** Secondary sidebar (desktop) / expanded filters (mobile) for Find Sponsors. */
  findSponsorsPanelOpen: boolean;
  setFindSponsorsPanelOpen: Dispatch<SetStateAction<boolean>>;
  /**
   * Clears the current result session (table), stops loading state, resets search params,
   * and opens the Find Sponsors filters panel so the user can run a new query.
   */
  resetFindSponsorsSession: () => void;
  /** Bumped when `resetFindSponsorsSession` runs — consumers clear local result state. */
  resultsResetTick: number;
  /**
   * Bumped with `resetFindSponsorsSession` — `DashboardShell` may open the mobile drawer so
   * the Find Sponsors filters (inside the nav) are reachable.
   */
  findSponsorsMobileNavBump: number;
  /**
   * Nonce for which Find Sponsors has already finished its client fetch (success or error).
   * Prevents re-running the search when `CreatePostDashboard` remounts after navigation (e.g. Lists → back).
   */
  lastFetchedSearchNonce: number;
  setLastFetchedSearchNonce: (n: number) => void;
  /** Last completed Find Sponsors result rows (survives `CreatePostDashboard` unmount when navigating away). */
  findSponsorsCachedLeads: LeadRow[];
  setFindSponsorsCachedLeads: Dispatch<SetStateAction<LeadRow[]>>;
};

const FindEmailsSearchContext =
  createContext<FindEmailsSearchContextValue | null>(null);

export function FindEmailsSearchProvider({ children }: { children: ReactNode }) {
  const [searchNonce, setSearchNonce] = useState(0);
  const [searching, setSearching] = useState(false);
  const [lastSearchParams, setLastSearchParams] =
    useState<FindSponsorsSearchParams | null>(null);
  const [findSponsorsPanelOpen, setFindSponsorsPanelOpen] = useState(false);
  const [resultsResetTick, setResultsResetTick] = useState(0);
  const [findSponsorsMobileNavBump, setFindSponsorsMobileNavBump] = useState(0);
  const [lastFetchedSearchNonce, setLastFetchedSearchNonce] = useState(0);
  const [findSponsorsCachedLeads, setFindSponsorsCachedLeads] = useState<LeadRow[]>([]);

  const requestSearch = useCallback((params: FindSponsorsSearchParams) => {
    setLastSearchParams(params);
    setSearchNonce((n) => n + 1);
  }, []);

  const resetFindSponsorsSession = useCallback(() => {
    setLastSearchParams(null);
    setSearchNonce(0);
    setSearching(false);
    setLastFetchedSearchNonce(0);
    setFindSponsorsCachedLeads([]);
    setResultsResetTick((t) => t + 1);
    setFindSponsorsMobileNavBump((t) => t + 1);
    setFindSponsorsPanelOpen(true);
  }, []);

  const value = useMemo(
    () => ({
      searchNonce,
      lastSearchParams,
      requestSearch,
      searching,
      setSearching,
      findSponsorsPanelOpen,
      setFindSponsorsPanelOpen,
      resetFindSponsorsSession,
      resultsResetTick,
      findSponsorsMobileNavBump,
      lastFetchedSearchNonce,
      setLastFetchedSearchNonce,
      findSponsorsCachedLeads,
      setFindSponsorsCachedLeads,
    }),
    [
      searchNonce,
      lastSearchParams,
      requestSearch,
      searching,
      findSponsorsPanelOpen,
      resetFindSponsorsSession,
      resultsResetTick,
      findSponsorsMobileNavBump,
      lastFetchedSearchNonce,
      findSponsorsCachedLeads,
    ],
  );

  return (
    <FindEmailsSearchContext.Provider value={value}>
      {children}
    </FindEmailsSearchContext.Provider>
  );
}

export function useFindEmailsSearch() {
  const ctx = useContext(FindEmailsSearchContext);
  if (!ctx) {
    throw new Error(
      "useFindEmailsSearch must be used within FindEmailsSearchProvider",
    );
  }
  return ctx;
}
