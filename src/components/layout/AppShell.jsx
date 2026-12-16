"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Sparkles,
  LayoutDashboard,
  Bot,
  Send,
  CalendarDays,
  Clapperboard,
  BrainCircuit,
  Share2,
  BarChart3,
  CreditCard,
  SlidersHorizontal,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronsUpDown,
  Plus,
  Layers,
  Activity,
  Image as ImageIcon,
  Film,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useWorkspace } from "@/context/WorkspaceContext";
import ThemeMenu from "@/components/ui/ThemeMenu";
import OnboardingTour from "@/components/tour/OnboardingTour";

export default function AppShell({ children }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { workspaces = [], current, selectWorkspace } = useWorkspace() || {};
  const [mobileOpen, setMobileOpen] = useState(false);

  const wid = current?.id || workspaces[0]?.id;
  const activeTab = searchParams.get("tab") || "";

  const navGroups = [
    {
      label: "Planning & AI",
      items: [
        { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
        ...(wid
          ? [
              {
                href: `/w/${wid}/studio/ai`,
                label: "AI Calendar & Ideas",
                icon: Bot,
                tourId: "nav-ai",
              },
              {
                href: `/w/${wid}/publishing`,
                label: "Approval & Publish",
                icon: Send,
              },
            ]
          : []),
      ],
    },
    ...(wid
      ? [
          {
            label: "Monitor & Queue",
            tourId: "nav-queue",
            items: [
              {
                href: `/w/${wid}/queue?tab=generation`,
                tab: "generation",
                label: "Generation Queue",
                icon: Activity,
              },
              {
                href: `/w/${wid}/queue?tab=images`,
                tab: "images",
                label: "Generated Images",
                icon: ImageIcon,
              },
              {
                href: `/w/${wid}/queue?tab=videos`,
                tab: "videos",
                label: "Generated Videos",
                icon: Film,
              },
              {
                href: `/w/${wid}/queue?tab=publish`,
                tab: "publish",
                label: "Publish Jobs",
                icon: Send,
              },
            ],
          },
          {
            label: "Studio & Brand",
            tourId: "nav-brand",
            items: [
              {
                href: `/w/${wid}/studio`,
                label: "Creative Studio",
                icon: Clapperboard,
              },
              {
                href: `/w/${wid}/business-profile`,
                label: "Brand Memory (RAG)",
                icon: BrainCircuit,
              },
              {
                href: `/w/${wid}/social-accounts`,
                label: "Social Channels",
                icon: Share2,
              },
            ],
          },
          {
            label: "Workspace",
            items: [
              {
                href: `/w/${wid}/analytics`,
                label: "Insights",
                icon: BarChart3,
              },
              {
                href: `/w/${wid}/subscription`,
                label: "Plan & Quotas",
                icon: CreditCard,
              },
              { href: `/w/${wid}/settings`, label: "Settings", icon: Settings },
            ],
          },
          {
            label: "Super Admin",
            items: [
              {
                href: `/w/${wid}/plans`,
                label: "Plan Builder",
                icon: SlidersHorizontal,
              },
            ],
          },
        ]
      : []),
  ];

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  function handleWorkspaceChange(e) {
    const nextId = Number(e.target.value);
    const target = workspaces.find((w) => w.id === nextId);
    if (target && selectWorkspace) selectWorkspace(target);
    router.push(`/w/${nextId}/calendar`);
  }

  function isItemActive(item) {
    const baseHref = item.href.split("?")[0];
    if (pathname !== baseHref) return false;
    if (item.tab) {
      return (activeTab || "generation") === item.tab;
    }
    return true;
  }

  const isCalendarActive = wid && pathname === `/w/${wid}/calendar`;

  const sidebarContent = (
    <div className="flex h-full w-full min-w-0 flex-col justify-between p-3.5 select-none">
      <div className="space-y-4 min-w-0">
        <div className="flex items-center justify-between px-1.5 pt-1">
          <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl shrink-0"
              style={{
                background: "var(--accent)",
                color: "var(--accent-ink)",
              }}
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="leading-tight min-w-0">
              <p className="font-display text-base font-medium tracking-tight truncate">
                GO <span style={{ color: "var(--accent-text)" }}>Studio</span>
              </p>
              <p
                className="text-[10px] font-medium truncate"
                style={{ color: "var(--muted)" }}
              >
                AI Automation Engine
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden ds-btn p-1.5"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-1.5" data-tour="workspace-switcher">
          {workspaces.length > 0 ? (
            <div className="relative">
              <select
                value={wid || ""}
                onChange={handleWorkspaceChange}
                className="ds-input text-xs font-medium pr-8 py-2 appearance-none cursor-pointer w-full"
                aria-label="Select workspace"
              >
                {workspaces.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
              <ChevronsUpDown
                className="h-3.5 w-3.5 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--muted)" }}
              />
            </div>
          ) : (
            <Link
              href="/workspaces"
              className="ds-btn w-full text-xs justify-center py-2"
            >
              <Plus className="h-3.5 w-3.5" /> Create Workspace
            </Link>
          )}
        </div>

        {wid && (
          <Link
            href={`/w/${wid}/calendar`}
            data-tour="nav-calendar"
            onClick={() => setMobileOpen(false)}
            className={`ds-btn w-full justify-between px-3.5 py-2.5 rounded-xl text-xs shadow-sm ${
              isCalendarActive
                ? "ds-btn-primary ring-2 ring-offset-1"
                : "ds-btn-primary"
            }`}
          >
            <span className="flex items-center gap-2 font-medium truncate">
              <CalendarDays className="h-4 w-4 shrink-0" />
              Content Calendar
            </span>
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold shrink-0"
              style={{
                background:
                  "color-mix(in srgb, var(--accent-ink) 18%, transparent)",
              }}
            >
              Hub
            </span>
          </Link>
        )}

        <nav className="space-y-5 pt-1">
          {navGroups.map((group) => (
            <div
              key={group.label}
              data-tour={group.tourId || undefined}
              className="space-y-1 rounded-xl"
            >
              <p
                className="px-2.5 text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--muted)" }}
              >
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      data-tour={item.tourId || undefined}
                      onClick={() => setMobileOpen(false)}
                      className="ds-nav-link text-xs py-2"
                      aria-current={active ? "page" : undefined}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div
        className="pt-3 mt-4 border-t space-y-2.5 min-w-0"
        style={{ borderColor: "var(--border)" }}
      >
        <Link
          href="/workspaces"
          onClick={() => setMobileOpen(false)}
          className="ds-nav-link text-xs py-1.5"
        >
          <Layers className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">All Workspaces</span>
        </Link>

        <div className="w-full overflow-hidden">
          <ThemeMenu />
        </div>

        <div className="ds-well p-2.5 flex items-center justify-between gap-2 min-w-0">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium truncate">
              {user?.fullName || "Creator"}
            </p>
            <p
              className="text-[11px] truncate"
              style={{ color: "var(--muted)" }}
            >
              {user?.email || ""}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="ds-btn p-1.5 shrink-0"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg)" }}>
      <aside className="hidden lg:block w-64 shrink-0 ds-sidebar sticky top-0 h-screen overflow-y-auto overflow-x-hidden">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 max-w-[80vw] ds-sidebar h-full overflow-y-auto overflow-x-hidden shadow-xl">
            {sidebarContent}
          </div>
          <div
            className="flex-1 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="ds-btn p-2"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="font-display text-base font-medium">
            GO <span style={{ color: "var(--accent-text)" }}>Studio</span>
          </span>
          <ThemeMenu />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* First-Time-Only Spotlight Software Tour */}
      <OnboardingTour user={user} hasWorkspace={workspaces.length > 0} />
    </div>
  );
}
