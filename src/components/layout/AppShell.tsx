"use client";

import { useState, type ReactNode } from "react";
import {
  Activity,
  Cpu,
  Database,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import { DataPulseLogo } from "@/components/brand/DataPulseLogo";
import { BRAND, WORKSPACE_NAV_ITEMS, type NavItem } from "@/lib/constants/brand";
import type { DashboardTab } from "@/types/dataset";
import { cn } from "@/lib/utils/cn";

const NAV_ICONS: Record<DashboardTab, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  upload: Database,
  quality: Activity,
  insights: Sparkles,
};

interface AppShellProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  activeDatasetName: string | null;
  onQuickUploadClick: () => void;
  children: ReactNode;
}

export function AppShell({
  activeTab,
  onSelectTab,
  activeDatasetName,
  onQuickUploadClick,
  children,
}: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navGroups: Array<{ group: string; ids: DashboardTab[] }> = [
    { group: "Operations", ids: ["overview", "upload"] },
    { group: "Intelligence", ids: ["quality", "insights"] },
  ];

  const renderNavGroup = (ids: DashboardTab[], closeDrawer?: boolean) =>
    ids
      .map((id) => WORKSPACE_NAV_ITEMS.find((item) => item.id === id))
      .filter((item): item is NavItem => Boolean(item))
      .map((item) => {
        const Icon = NAV_ICONS[item.id];
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelectTab(item.id);
              if (closeDrawer) setMobileNavOpen(false);
            }}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-all",
              isActive
                ? "border border-cyan-400/40 bg-gradient-to-r from-cyan-500/18 to-sky-500/8 font-medium text-cyan-100 shadow-[0_0_24px_rgba(6,182,212,0.16)]"
                : "border border-transparent text-slate-400 hover:border-slate-800 hover:bg-navy-850/80 hover:text-slate-100"
            )}
          >
            <span className="flex items-center gap-2.5">
              <Icon
                className={cn(
                  "h-4 w-4 transition-colors",
                  isActive ? "text-cyan-300" : "text-slate-500 group-hover:text-cyan-400"
                )}
              />
              <span>{item.label}</span>
            </span>
            {item.badge && (
              <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                {item.badge}
              </span>
            )}
          </button>
        );
      });

  return (
    <div className="flex min-h-screen flex-col bg-navy-950 text-slate-100 bg-datapulse-grid">
      {/* Top Command Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-navy-950/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileNavOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-navy-900 text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-300 lg:hidden"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <DataPulseLogo showTagline />
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {activeDatasetName && (
              <div className="hidden md:flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-200">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                <span className="max-w-44 truncate font-mono text-[11px]">
                  {activeDatasetName}
                </span>
              </div>
            )}

            <div className="hidden xl:flex items-center gap-2 rounded-full border border-slate-800 bg-navy-900/90 px-3 py-1.5 text-xs text-slate-300">
              <Cpu className="h-3.5 w-3.5 text-cyan-400" />
              <span>Autonomous Local Engine</span>
            </div>

            <button
              type="button"
              onClick={onQuickUploadClick}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/45 bg-gradient-to-r from-cyan-500/20 to-sky-500/15 px-3.5 py-1.5 text-xs font-semibold text-cyan-100 transition-all hover:border-cyan-300 hover:shadow-[0_0_24px_rgba(34,211,238,0.28)]"
            >
              <UploadCloud className="h-3.5 w-3.5 text-cyan-300" />
              <span>Upload CSV</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Command Center Shell */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="dp-panel sticky top-22 flex flex-col gap-5 rounded-2xl border border-slate-800/90 p-4 backdrop-blur-md">
            {navGroups.map((group) => (
              <div key={group.group}>
                <p className="px-2.5 font-mono text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
                  {group.group}
                </p>
                <nav aria-label={group.group} className="mt-2 space-y-1">
                  {renderNavGroup(group.ids)}
                </nav>
              </div>
            ))}

            <div className="rounded-xl border border-cyan-500/20 bg-navy-950/85 p-3.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-medium text-cyan-200">
                  <ShieldCheck className="h-4 w-4 text-cyan-400" />
                  <span>Zero-Key Runtime</span>
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                100% browser-local execution. Deterministic algorithms with full audit traceability.
              </p>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer Navigation */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div
              className="fixed inset-0 bg-navy-950/80 backdrop-blur-xs"
              onClick={() => setMobileNavOpen(false)}
            />
            <nav
              aria-label="Mobile navigation"
              className="fixed inset-y-0 left-0 w-72 border-r border-slate-800 bg-navy-900 p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <DataPulseLogo compact />
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-5 space-y-5">
                {navGroups.map((group) => (
                  <div key={group.group}>
                    <p className="px-2.5 font-mono text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
                      {group.group}
                    </p>
                    <div className="mt-2 space-y-1">
                      {renderNavGroup(group.ids, true)}
                    </div>
                  </div>
                ))}
              </div>
            </nav>
          </div>
        )}

        {/* Primary Workspace */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-navy-950/90">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-200">{BRAND.name}</span>
            <span className="text-slate-600">•</span>
            <span>{BRAND.track}</span>
          </div>
          <div className="font-mono text-[11px] text-slate-500">
            Next.js App Router · TypeScript · Tailwind CSS · Recharts · 100% Local Intelligence
          </div>
        </div>
      </footer>
    </div>
  );
}
