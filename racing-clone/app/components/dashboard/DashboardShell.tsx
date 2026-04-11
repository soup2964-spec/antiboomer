"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  BookUser,
  ChevronDown,
  ChevronsUpDown,
  CircleHelp,
  CreditCard,
  FileText,
  List,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Plus,
  Search,
  Send,
  Settings,
  UserCog,
  Wallet,
  House,
  Library,
  Activity,
} from "lucide-react";
import { DOCS_URL, SOCIAL_X_URL, supportMailtoHref } from "@/app/config/site";
import { CustomerSupportDialog } from "@/app/components/dashboard/CustomerSupportDialog";
import { useFindEmailsSearch } from "@/app/contexts/FindEmailsSearchContext";
import { useSubscriptionPlan } from "@/app/hooks/useSubscriptionPlan";
import { clerkAvatarInitial, clerkPrimaryEmail } from "@/app/lib/clerkUserDisplay";

function NavGroup({
  label,
  defaultOpen = true,
  children,
}: {
  label: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="flex flex-col gap-0.5 mb-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 px-2 py-1.5 text-sm font-medium text-base-content/70 hover:bg-base-200/30 hover:text-base-content rounded transition-colors cursor-pointer w-full"
      >
        <span>{label}</span>
        <ChevronDown
          className={`size-2 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all ${open ? "max-h-[500px]" : "max-h-0"}`}
      >
        {children}
      </div>
    </div>
  );
}

function NavLink({
  href,
  icon: Icon,
  children,
  active,
  extraIcon,
  onNavigate,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  active?: boolean;
  extraIcon?: React.ReactNode;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`group flex items-center gap-2 px-2 h-8 rounded text-sm font-medium transition-colors w-full ${
        active
          ? "bg-base-200/60 text-base-content font-semibold"
          : "hover:bg-base-200/50 text-base-content hover:text-base-content"
      }`}
    >
      <Icon
        className={`size-4 flex-shrink-0 ${active ? "text-primary" : ""}`}
      />
      <span className="truncate flex-1">{children}</span>
      {extraIcon}
    </Link>
  );
}

function FindEmailsFiltersPanel({
  city,
  setCity,
  zipCode,
  setZipCode,
  businessType,
  setBusinessType,
  onSearch,
  searching,
}: {
  city: string;
  setCity: (v: string) => void;
  zipCode: string;
  setZipCode: (v: string) => void;
  businessType: string;
  setBusinessType: (v: string) => void;
  onSearch: () => void;
  searching: boolean;
}) {
  const fieldClass =
    "collapse collapse-arrow rounded-xl border border-base-300 bg-base-100/80 transition-colors duration-300 hover:border-primary hover:bg-primary/5";

  return (
    <div className="card border-2 border-base-300 bg-base-100/50 shadow-sm">
      <div className="card-body gap-0 p-3 sm:p-4">
        <div className="space-y-2">
          <div className={fieldClass}>
            <input type="checkbox" aria-label="Toggle City" />
            <div className="collapse-title text-sm font-medium min-h-0 py-3 pr-10">
              City
            </div>
            <div className="collapse-content text-sm">
              <div className="pt-0 pb-1">
                <label className="sr-only" htmlFor="find-emails-city">
                  City
                </label>
                <input
                  id="find-emails-city"
                  type="text"
                  className="input input-bordered w-full"
                  placeholder="e.g. Austin"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  autoComplete="address-level2"
                />
              </div>
            </div>
          </div>

          <div className={fieldClass}>
            <input type="checkbox" aria-label="Toggle Zip code" />
            <div className="collapse-title text-sm font-medium min-h-0 py-3 pr-10">
              Zip code
            </div>
            <div className="collapse-content text-sm">
              <div className="pt-0 pb-1">
                <label className="sr-only" htmlFor="find-emails-zip">
                  Zip code
                </label>
                <input
                  id="find-emails-zip"
                  type="text"
                  inputMode="numeric"
                  className="input input-bordered w-full"
                  placeholder="e.g. 78701"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  autoComplete="postal-code"
                />
              </div>
            </div>
          </div>

          <div className={fieldClass}>
            <input type="checkbox" aria-label="Toggle Type of business" />
            <div className="collapse-title text-sm font-medium min-h-0 py-3 pr-10">
              Type of business
            </div>
            <div className="collapse-content text-sm">
              <div className="pt-0 pb-1">
                <label className="sr-only" htmlFor="find-emails-business">
                  Type of business
                </label>
                <input
                  id="find-emails-business"
                  type="text"
                  className="input input-bordered w-full"
                  placeholder="e.g. auto repair, dental office, gym"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  autoComplete="off"
                />
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onSearch}
          disabled={
            searching || city.trim().length === 0 || zipCode.trim().length === 0
          }
          className="btn btn-primary btn-sm w-full gap-2 mt-3 shadow-sm"
        >
          {searching ? (
            <>
              <Loader2 className="size-4 animate-spin shrink-0" aria-hidden />
              Searching…
            </>
          ) : (
            <>
              <Search className="size-4 shrink-0" aria-hidden />
              Search
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isBulkToolsRoute = pathname === "/dashboard/bulk-tools";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const workspaceMenuRef = useRef<HTMLDivElement>(null);
  const customerSupportDialogRef = useRef<HTMLDialogElement>(null);
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [businessType, setBusinessType] = useState("");
  const {
    requestSearch,
    searching,
    findSponsorsPanelOpen,
    setFindSponsorsPanelOpen,
    findSponsorsMobileNavBump,
  } = useFindEmailsSearch();

  const handleFindSponsorsSearch = useCallback(() => {
    requestSearch({
      city: city.trim(),
      zipCode: zipCode.trim(),
      businessType: businessType.trim(),
    });
  }, [city, zipCode, businessType, requestSearch]);
  const { plan, label: planLabel } = useSubscriptionPlan();
  const { user, isLoaded: userLoaded } = useUser();
  const { signOut } = useClerk();

  const primaryEmail = clerkPrimaryEmail(user);
  /** Sidebar shows the same email used for Clerk sign-in. */
  const sidebarEmailLine = !userLoaded ? "…" : primaryEmail || "—";
  const planSubtitle = plan === "free" ? planLabel : `${planLabel} plan`;
  const profileImageUrl = user?.imageUrl?.trim() || null;

  const closeMobile = () => setMobileOpen(false);
  const isCreate = pathname?.startsWith("/dashboard/create");
  const isLists = pathname === "/dashboard/lists";

  const toggleFindEmailsMenu = () => {
    setFindSponsorsPanelOpen((prev) => {
      const next = !prev;
      if (next) router.push("/dashboard/create");
      return next;
    });
  };

  const filterPanelProps = {
    city,
    setCity,
    zipCode,
    setZipCode,
    businessType,
    setBusinessType,
    onSearch: handleFindSponsorsSearch,
    searching,
  };

  const docsNavClass =
    "group flex items-center gap-2 px-2 h-8 rounded text-sm font-medium transition-colors hover:bg-base-200/50 text-base-content hover:text-base-content w-full";
  const docsIsExternal = /^https?:\/\//i.test(DOCS_URL);

  useEffect(() => {
    if (findSponsorsMobileNavBump === 0) return;
    if (typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(max-width: 767px)").matches) {
      setMobileOpen(true);
    }
  }, [findSponsorsMobileNavBump]);

  useEffect(() => {
    if (!workspaceMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const el = workspaceMenuRef.current;
      if (el && !el.contains(e.target as Node)) {
        setWorkspaceMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [workspaceMenuOpen]);

  return (
    <div className="min-h-screen md:h-screen flex">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-[999] bg-black/40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="flex shrink-0 h-screen">
      <aside
        className={`bg-base-100 text-base-content h-screen flex flex-col border-r border-base-200 overflow-visible w-[72%] max-w-[220px] md:max-w-none md:w-48 fixed z-[1000] md:relative transition-transform duration-300 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col flex-shrink-0 overflow-visible">
          <div className="flex items-center px-3 py-3 border-b border-base-200">
            <Link
              href="/dashboard/create"
              className="flex items-center gap-2 min-w-0"
              onClick={closeMobile}
            >
              <Image
                src="/logo.png"
                alt="Sponsorfi logo"
                width={32}
                height={32}
                className="w-8 h-8 shrink-0 object-contain"
                unoptimized
              />
              <span className="text-md font-bold truncate">Sponsorfi</span>
            </Link>
          </div>

          <div className="px-2 pt-2 pb-3 border-b border-base-200 overflow-visible">
            <div className="text-sm font-medium text-base-content/70 px-2 mb-1">
              Workspace
            </div>
            <div className="relative overflow-visible" ref={workspaceMenuRef}>
              <button
                type="button"
                aria-expanded={workspaceMenuOpen}
                aria-haspopup="menu"
                aria-controls="workspace-switcher-menu"
                onClick={() => setWorkspaceMenuOpen((o) => !o)}
                className="w-full flex items-center justify-between px-2 py-1.5 rounded hover:bg-base-200/50 transition-colors"
              >
                <div className="flex items-center gap-2 truncate">
                  <House className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate text-sm font-medium">main</span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-base-content/50 transition-transform shrink-0 ${workspaceMenuOpen ? "rotate-180" : ""}`}
                />
              </button>
              {workspaceMenuOpen && (
                <div
                  id="workspace-switcher-menu"
                  role="menu"
                  className="absolute left-0 right-0 z-[1100] p-2 shadow-lg bg-base-100 rounded-box mt-1 border border-base-200 max-h-[70vh] overflow-y-auto overflow-x-hidden"
                >
                  <ul className="menu p-0 w-full">
                    <li>
                      <button
                        type="button"
                        role="menuitem"
                        className="flex items-center gap-2 text-sm active"
                        onClick={() => setWorkspaceMenuOpen(false)}
                      >
                        <House className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">main</span>
                      </button>
                    </li>
                    <div className="divider my-1" />
                    <li>
                      <Link
                        href="/dashboard/workspaces"
                        role="menuitem"
                        className="flex items-center gap-3 text-sm"
                        onClick={() => {
                          setWorkspaceMenuOpen(false);
                          closeMobile();
                        }}
                      >
                        <Settings className="w-5 h-5 shrink-0" aria-hidden />
                        <span>Manage Workspaces</span>
                      </Link>
                    </li>
                    <li>
                      <button
                        type="button"
                        role="menuitem"
                        className="flex items-center gap-3 text-sm w-full text-left"
                        onClick={() => setWorkspaceMenuOpen(false)}
                      >
                        <Plus className="w-5 h-5 shrink-0" aria-hidden />
                        <span>New Workspace</span>
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        <nav className="flex-1 flex flex-col gap-0.5 overflow-y-auto px-2 pt-2 pb-4">
          <button
            type="button"
            onClick={toggleFindEmailsMenu}
            className={`w-full flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-semibold rounded-md transition-colors mb-2 ${
              findSponsorsPanelOpen
                ? "bg-primary/90 text-primary-content ring-2 ring-primary ring-offset-2 ring-offset-base-100"
                : "bg-primary text-primary-content hover:bg-primary/90"
            }`}
          >
            <Search className="size-5" />
            <span>Find Sponsors</span>
          </button>

          {findSponsorsPanelOpen && (
            <div className="md:hidden mb-2 -mt-1">
              <p className="text-sm font-medium text-base-content/70 px-1 mb-2">
                Search filters
              </p>
              <FindEmailsFiltersPanel {...filterPanelProps} />
            </div>
          )}

          <NavGroup label="Create">
            <Link
              href="/dashboard/create"
              onClick={(e) => {
                e.preventDefault();
                toggleFindEmailsMenu();
              }}
              className={`group flex items-center gap-2 px-2 h-8 rounded text-sm font-medium transition-colors w-full ${
                pathname === "/dashboard/create"
                  ? "bg-base-200/60 text-base-content font-semibold"
                  : "hover:bg-base-200/50 text-base-content hover:text-base-content"
              }`}
            >
              <Search
                className={`size-4 flex-shrink-0 ${pathname === "/dashboard/create" ? "text-primary" : ""}`}
              />
              <span className="truncate flex-1">Find Sponsors</span>
            </Link>
            <NavLink
              href="/dashboard/lists"
              icon={List}
              active={pathname === "/dashboard/lists"}
              onNavigate={closeMobile}
            >
              Email list
            </NavLink>
          </NavGroup>

          <NavGroup label="Campaigns">
            <NavLink
              href="/dashboard/bulk-tools"
              icon={Send}
              active={isBulkToolsRoute}
              onNavigate={closeMobile}
            >
              Campaign setup
            </NavLink>
            <NavLink
              href="/dashboard/active-campaigns"
              icon={Activity}
              active={pathname === "/dashboard/active-campaigns"}
              onNavigate={closeMobile}
            >
              Active campaigns
            </NavLink>
          </NavGroup>

          <NavGroup label="Workspace">
            <NavLink
              href="/dashboard/connections"
              icon={Mail}
              onNavigate={closeMobile}
            >
              Connected Emails
            </NavLink>
          </NavGroup>

          <NavGroup label="Configuration">
            <NavLink
              href="/dashboard/settings"
              icon={UserCog}
              onNavigate={closeMobile}
            >
              Settings
            </NavLink>
            <NavLink
              href="/dashboard/settings/plans"
              icon={CreditCard}
              onNavigate={closeMobile}
            >
              Billing
            </NavLink>
          </NavGroup>

          <NavGroup label="Resources">
            <NavLink
              href="/dashboard/resources"
              icon={Library}
              active={pathname === "/dashboard/resources"}
              onNavigate={closeMobile}
            >
              Resources
            </NavLink>
          </NavGroup>

          <NavGroup label="Support">
            <button
              type="button"
              onClick={() => {
                closeMobile();
                customerSupportDialogRef.current?.showModal();
              }}
              className="group flex items-center gap-2 px-2 h-8 rounded text-sm font-medium transition-colors hover:bg-base-200/50 text-base-content hover:text-base-content w-full text-left"
            >
              <Mail className="size-4 flex-shrink-0" />
              <span className="truncate">Contact support</span>
            </button>
            {SOCIAL_X_URL ? (
              <Link
                href={SOCIAL_X_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMobile}
                className="group flex items-center gap-2 px-2 h-8 rounded text-sm font-medium transition-colors hover:bg-base-200/50 text-base-content hover:text-base-content w-full"
              >
                <svg
                  role="img"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                  className="size-4 flex-shrink-0"
                  fill="currentColor"
                >
                  <title>X</title>
                  <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                </svg>
                <span className="truncate">Stay updated</span>
              </Link>
            ) : null}
            <Link
              href="/growth-guide/content"
              onClick={closeMobile}
              className="group flex items-center gap-2 px-2 h-8 rounded text-sm font-medium transition-colors hover:bg-base-200/50 text-base-content hover:text-base-content w-full"
            >
              <BookOpen className="size-4 flex-shrink-0" />
              <span className="truncate">Growth guide</span>
            </Link>
            {docsIsExternal ? (
              <a
                href={DOCS_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMobile}
                className={docsNavClass}
              >
                <FileText className="size-4 flex-shrink-0" />
                <span className="truncate">Docs</span>
              </a>
            ) : (
              <Link href={DOCS_URL} onClick={closeMobile} className={docsNavClass}>
                <FileText className="size-4 flex-shrink-0" />
                <span className="truncate">Docs</span>
              </Link>
            )}
          </NavGroup>
        </nav>

        <div className="dropdown dropdown-top border-t border-base-200">
          <div
            tabIndex={0}
            role="button"
            className="px-3 py-2.5 flex flex-row items-center gap-2 group hover:bg-base-200/30 cursor-pointer transition-colors"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
              {profileImageUrl ? (
                <Image
                  src={profileImageUrl}
                  alt=""
                  width={32}
                  height={32}
                  className="w-8 h-8 object-cover"
                  unoptimized
                />
              ) : (
                <span aria-hidden>{userLoaded ? clerkAvatarInitial(user) : "…"}</span>
              )}
            </div>
            <div className="flex flex-col items-start flex-1 min-w-0">
              <span className="text-sm font-medium truncate w-full" title={primaryEmail || undefined}>
                {sidebarEmailLine}
              </span>
              <span className="text-xs text-base-content/60 truncate w-full">{planSubtitle}</span>
            </div>
            <ChevronsUpDown className="size-4 opacity-50 group-hover:opacity-70 transition-opacity flex-shrink-0" />
          </div>
          <ul
            tabIndex={0}
            className="dropdown-content menu bg-base-100 rounded-lg border border-base-300 z-[1] w-64 p-2 mt-0 mb-2 mx-2"
          >
            <li>
              <Link href="/dashboard/settings" onClick={closeMobile}>
                <Settings className="size-4" />
                Settings
              </Link>
            </li>
            <li>
              <Link href="/dashboard/settings/plans" onClick={closeMobile}>
                <BookUser className="size-4" />
                Plans
              </Link>
            </li>
            <li>
              <a href={supportMailtoHref()} onClick={closeMobile}>
                <CircleHelp className="size-4" />
                Support
              </a>
            </li>
            <li>
              <Link href="/dashboard/settings/billing" onClick={closeMobile}>
                <Wallet className="size-4" />
                Billing
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  closeMobile();
                  void signOut({ redirectUrl: "/signin" });
                }}
                className="text-error hover:bg-error/20"
              >
                <LogOut className="size-4" />
                Logout
              </button>
            </li>
          </ul>
        </div>
      </aside>

      {findSponsorsPanelOpen && (
        <div className="hidden md:flex flex-col w-56 shrink-0 border-r border-base-200 bg-base-100 h-screen overflow-y-auto overflow-x-hidden z-[999]">
          <div className="sticky top-0 z-10 shrink-0 border-b border-base-200 bg-base-100 px-3 py-3 sm:px-4">
            <h2 className="font-semibold text-base leading-tight tracking-tight">
              Search filters
            </h2>
            <p className="text-sm text-base-content/70 mt-1">
              Refine your email search
            </p>
          </div>
          <div className="flex-1 px-3 py-4 sm:px-4 bg-base-200/40">
            <FindEmailsFiltersPanel {...filterPanelProps} />
          </div>
        </div>
      )}
      </div>

      <main className="flex-1 overflow-y-auto overflow-x-hidden bg-base-200/40 md:ml-0 md:pl-0">
        <div className="flex-1 min-w-0 min-h-full md:pl-0">
          {children}
        </div>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-base-100 border-t border-base-300">
        <div className="flex items-stretch justify-around px-1 py-2 pb-safe gap-0.5">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`flex flex-col items-center justify-center gap-1 p-1.5 rounded-lg transition-colors min-w-0 flex-1 ${
              mobileOpen
                ? "text-primary bg-primary/10"
                : "text-base-content/70 hover:text-base-content hover:bg-base-200"
            }`}
          >
            <Menu className="size-5 shrink-0" />
            <span className="text-[10px] sm:text-xs font-medium text-center leading-tight">Menu</span>
          </button>
          <Link
            href="/dashboard/create"
            onClick={() => {
              setFindSponsorsPanelOpen(true);
              closeMobile();
            }}
            className={`flex flex-col items-center justify-center gap-1 p-1.5 rounded-lg transition-colors min-w-0 flex-1 ${
              isCreate
                ? "text-primary bg-primary/10"
                : "text-base-content/70 hover:text-base-content hover:bg-base-200"
            }`}
          >
            <Search className="size-5 shrink-0" />
            <span className="text-[10px] sm:text-xs font-medium text-center leading-tight px-0.5 line-clamp-2">
              Find Sponsors
            </span>
          </Link>
          <Link
            href="/dashboard/lists"
            onClick={closeMobile}
            className={`flex flex-col items-center justify-center gap-1 p-1.5 rounded-lg transition-colors min-w-0 flex-1 ${
              isLists
                ? "text-primary bg-primary/10"
                : "text-base-content/70 hover:text-base-content hover:bg-base-200"
            }`}
          >
            <List className="size-5 shrink-0" />
            <span className="text-[10px] sm:text-xs font-medium text-center leading-tight px-0.5 line-clamp-2">
              Email list
            </span>
          </Link>
          <Link
            href="/dashboard/connections"
            onClick={closeMobile}
            className="flex flex-col items-center justify-center gap-1 p-1.5 rounded-lg transition-colors min-w-0 flex-1 text-base-content/70 hover:text-base-content hover:bg-base-200"
          >
            <Mail className="size-5 shrink-0" />
            <span className="text-[10px] sm:text-xs font-medium leading-tight text-center px-0.5 line-clamp-2">
              Connected Emails
            </span>
          </Link>
        </div>
      </nav>

      <CustomerSupportDialog dialogRef={customerSupportDialogRef} />
    </div>
  );
}
