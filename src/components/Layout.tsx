import {
  AlertTriangle,
  Bell,
  Eye,
  LayoutGrid,
  MapPin,
  Menu,
  Search,
  Shield,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { PageId, Village } from '../types/village';

interface LayoutProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  villages: Village[];
  selectedVillageId: string;
  onSelectVillage: (villageId: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  newAlertsCount: number;
  highRiskVillages: Village[];
  onReviewHighRiskAlerts: () => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: PageId; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'village-detail', label: 'Village detail', icon: MapPin },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'screening', label: 'Screening data', icon: Eye },
];

export function Layout({
  activePage,
  onNavigate,
  villages,
  selectedVillageId,
  onSelectVillage,
  searchQuery,
  onSearchChange,
  newAlertsCount,
  highRiskVillages,
  onReviewHighRiskAlerts,
  children,
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const searchWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchWrapperRef.current &&
        !searchWrapperRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setSearchFocused(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const matchingVillages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return villages.filter((v) => v.name.toLowerCase().includes(q)).slice(0, 6);
  }, [villages, searchQuery]);

  const highRiskNamesSummary = useMemo(() => {
    if (highRiskVillages.length === 0) return '';
    const names = highRiskVillages.map((v) => v.name);
    if (names.length === 1) return names[0];
    if (names.length === 2) return `${names[0]} and ${names[1]}`;
    return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  }, [highRiskVillages]);

  const showGlobalHighRiskBanner =
    highRiskVillages.length > 0 && !bannerDismissed && activePage === 'overview';

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Top Healthcare Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavClick('overview')}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
                <Shield className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <div className="text-sm font-semibold text-slate-900">VillageGuard</div>
                <div className="hidden text-[11px] text-slate-500 sm:block">
                  Jaundice early warning
                </div>
              </div>
            </button>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const isActive = activePage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleNavClick(id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-teal-50 text-teal-800'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${isActive ? 'text-teal-700' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                    {id === 'alerts' && newAlertsCount > 0 && (
                      <span className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                        {newAlertsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2.5">
            <div ref={searchWrapperRef} className="relative hidden w-52 sm:block lg:w-60">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder={
                  activePage === 'alerts' ? 'Search alerts...' : 'Search locations...'
                }
                aria-label="Search locations or alerts"
                className="h-9 w-full rounded-md border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
              />

              {searchFocused &&
                activePage !== 'alerts' &&
                searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-40 mt-1 rounded-lg border border-slate-200 bg-white py-1 shadow-md">
                    {matchingVillages.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-slate-500">
                        No locations matching &ldquo;{searchQuery}&rdquo;
                      </div>
                    ) : (
                      matchingVillages.map((village) => (
                        <button
                          key={village.id}
                          type="button"
                          onClick={() => {
                            onSelectVillage(village.id);
                            onNavigate('village-detail');
                            setSearchFocused(false);
                          }}
                          className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <span className="font-medium text-slate-900">{village.name}</span>
                          <span className="text-xs text-slate-500">
                            {village.riskLevel} · {village.riskScore}/100
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
            </div>

            <div className="hidden md:block">
              <label htmlFor="topbar-village-select" className="sr-only">
                Select location
              </label>
              <select
                id="topbar-village-select"
                value={selectedVillageId}
                onChange={(e) => {
                  onSelectVillage(e.target.value);
                  if (activePage === 'overview') {
                    onNavigate('village-detail');
                  }
                }}
                className="h-9 rounded-md border border-slate-200 bg-white px-2.5 text-sm text-slate-700 focus:border-teal-600 focus:outline-none"
              >
                {villages.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.riskLevel})
                  </option>
                ))}
              </select>
            </div>

            <div
              className="hidden h-8 w-8 items-center justify-center rounded-full bg-teal-700 text-xs font-semibold text-white sm:flex"
              title="District Health Officer · Kothri 100 km Zone (MP)"
            >
              DH
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
            <div className="mb-3 sm:hidden">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search locations or alerts..."
                aria-label="Search locations or alerts"
                className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900"
              />
            </div>
            <nav className="flex flex-wrap gap-1.5" aria-label="Mobile navigation">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const isActive = activePage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleNavClick(id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                      isActive
                        ? 'bg-teal-50 text-teal-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{label}</span>
                    {id === 'alerts' && newAlertsCount > 0 && (
                      <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {newAlertsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {showGlobalHighRiskBanner && (
          <div
            role="alert"
            className="mb-6 flex flex-col gap-3 rounded-lg border border-red-200 border-l-4 border-l-red-600 bg-red-50/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3 sm:items-center">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-red-600 sm:mt-0"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-red-900">
                  {highRiskVillages.length}{' '}
                  {highRiskVillages.length === 1 ? 'location is' : 'locations are'} at
                  High risk
                </p>
                <p className="text-xs text-red-800 sm:text-sm">
                  {highRiskNamesSummary} need preventive action this week.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={onReviewHighRiskAlerts}
                className="rounded-md bg-red-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-red-700 sm:text-sm"
              >
                Review alerts
              </button>
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                className="rounded-md p-1 text-red-700 hover:bg-red-100"
                aria-label="Dismiss high risk banner"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {children}
      </main>

      {/* Clean Healthcare Footer */}
      <footer className="border-t border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="text-xs text-slate-500">
            <strong className="font-semibold text-slate-700">VillageGuard</strong> ·
            Kothri 100 km Zone (Madhya Pradesh) · Jaundice Surveillance · Week 48
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
            {NAV_ITEMS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleNavClick(id)}
                className="hover:text-teal-700"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
