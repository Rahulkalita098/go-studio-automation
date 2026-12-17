"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

const WIDGET_SCRIPT_ID = "go-studio-chatbot-widget";
const WIDGET_SRC = "https://chatbot-project-ochre-one.vercel.app/widget.js";
const WIDGET_ID = "-AUHGV2k9RQZ7oqXKOVaaiMS5TosszE-CPRrg3js_P8";

export default function MarketingFooter() {
  useEffect(() => {
    if (document.getElementById(WIDGET_SCRIPT_ID)) return;

    const script = document.createElement("script");
    script.id = WIDGET_SCRIPT_ID;
    script.src = WIDGET_SRC;
    script.setAttribute("data-widget-id", WIDGET_ID);
    script.async = true;

    document.body.appendChild(script);
  }, []);

  return (
    <footer
      className="mt-20 border-t"
      style={{ borderColor: "var(--border)", background: "var(--sidebar)" }}
    >
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full"
                style={{
                  background: "var(--accent)",
                  color: "var(--accent-ink)",
                }}
              >
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-medium">
                GO <span style={{ color: "var(--accent-text)" }}>Studio</span>
              </span>
            </Link>
            <p className="text-sm max-w-md" style={{ color: "var(--muted)" }}>
              GrowOnlineStudio (GO Studio) — social media automated. Forget
              managing a social media team; use one AI for brand memory,
              visuals, reels, scheduling, and publishing.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p
              className="font-medium text-xs uppercase tracking-wider"
              style={{ color: "var(--muted)" }}
            >
              Product
            </p>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="hover:underline">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/how-to-setup" className="hover:underline">
                  How to Setup
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:underline">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:underline">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p
              className="font-medium text-xs uppercase tracking-wider"
              style={{ color: "var(--muted)" }}
            >
              Workspace
            </p>
            <ul className="space-y-2">
              <li>
                <Link href="/login" className="hover:underline">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:underline">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:underline">
                  AI Command Center
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
          style={{ borderColor: "var(--border)", color: "var(--muted)" }}
        >
          <span>
            © {new Date().getFullYear()} GrowOnlineStudio (GO Studio). All
            rights reserved.
          </span>
          <span>growonlinestudio.in · Automated AI Studio & Publishing</span>
        </div>
      </div>
    </footer>
  );
}
