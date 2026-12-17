"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";
import ThemeMenu from "@/components/ui/ThemeMenu";
import { useAuth } from "@/context/AuthContext";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/how-to-setup", label: "How to Setup" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact Us" },
];

export default function MarketingNavbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full max-w-full px-3 sm:px-4 pt-3 sm:pt-4 pb-2">
      <div className="mx-auto max-w-6xl min-w-0">
        <div className="ds-sm flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full backdrop-blur-md bg-[color-mix(in_srgb,var(--surface)_90%,transparent)] max-w-full">
          {/* Brand Mark */}
          <Link
            href="/"
            className="flex items-center gap-2 pl-0.5 sm:pl-1 shrink-0 whitespace-nowrap"
          >
            <span
              className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full shrink-0"
              style={{
                background: "var(--accent)",
                color: "var(--accent-ink)",
              }}
            >
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <span className="font-display text-sm sm:text-base font-medium tracking-tight whitespace-nowrap">
              GO <span style={{ color: "var(--accent-text)" }}>Studio</span>
            </span>
          </Link>

          {/* Desktop centered pill links */}
          <nav className="hidden lg:flex items-center gap-1 rounded-full p-1 ds-well shrink-0">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0"
                  style={
                    active
                      ? {
                          background: "var(--surface)",
                          color: "var(--accent-text)",
                          boxShadow: "var(--shadow)",
                        }
                      : { color: "var(--muted)" }
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Show ThemeMenu inline only on md+ screens */}
            <div className="hidden md:block shrink-0">
              <ThemeMenu />
            </div>

            {user ? (
              <Link
                href="/dashboard"
                className="ds-btn ds-btn-primary rounded-full text-xs px-3 sm:px-4 py-1.5 sm:py-2 whitespace-nowrap shrink-0"
              >
                <span className="hidden xs:inline">Open Studio</span>
                <span className="xs:hidden">Studio</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex ds-btn rounded-full text-xs px-3.5 py-2 whitespace-nowrap shrink-0"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="ds-btn ds-btn-primary rounded-full text-xs px-3 sm:px-4 py-1.5 sm:py-2 whitespace-nowrap shrink-0"
                >
                  Start Free
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden ds-btn rounded-full p-2 shrink-0"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileOpen && (
          <div className="lg:hidden mt-2 ds-panel p-3 space-y-1.5">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="ds-nav-link"
                aria-current={pathname === item.href ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}

            {/* Theme controls inside drawer on mobile */}
            <div className="md:hidden pt-2 mt-2 border-t border-[var(--border)] flex items-center justify-between gap-2 px-1">
              <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                Theme
              </span>
              <ThemeMenu />
            </div>

            {user ? (
              <div className="pt-2">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="ds-btn ds-btn-primary w-full justify-center text-xs whitespace-nowrap"
                >
                  Open Studio <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="pt-2 flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="ds-btn flex-1 justify-center text-xs whitespace-nowrap"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="ds-btn ds-btn-primary flex-1 justify-center text-xs whitespace-nowrap"
                >
                  Start Free
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
