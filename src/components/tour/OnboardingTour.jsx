"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Sparkles,
  CalendarDays,
  Bot,
  Activity,
  Clapperboard,
  Layers,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
} from "lucide-react";

const TOUR_STEPS = [
  {
    target: null,
    icon: Sparkles,
    badge: "Welcome Tour",
    title: "Welcome to GO Studio!",
    description:
      "Take a quick 30-second tour of your AI social media engine. We'll show you how to plan a full month, generate visuals & copy automatically, and publish across your channels.",
  },
  {
    target: '[data-tour="nav-calendar"]',
    icon: CalendarDays,
    badge: "Step 1 · Hub",
    title: "Your Content Calendar Hub",
    description:
      "Every post lives directly on its calendar date. Click any date to inspect previews, edit captions, add new posts, remake content, or queue the entire month for AI generation in one click.",
  },
  {
    target: '[data-tour="nav-ai"]',
    icon: Bot,
    badge: "Step 2 · Planning",
    title: "AI Calendar & Idea Studio",
    description:
      "Generate and compare 3 full monthly calendar strategies tailored to your plan limits, or brainstorm fresh seasonal ideas, carousel series, and video hooks with your AI agent.",
  },
  {
    target: '[data-tour="nav-queue"]',
    icon: Activity,
    badge: "Step 3 · Automation",
    title: "Live Generation & Publish Monitor",
    description:
      "Track background AI copywriting, image & carousel generation, video rendering, and scheduled publish jobs in real time without blocking your workflow.",
  },
  {
    target: '[data-tour="nav-brand"]',
    icon: Clapperboard,
    badge: "Step 4 · Brand & Studio",
    title: "Creative Studio, Brand Memory & Channels",
    description:
      "Fine-tune graphics and timelines in Creative Studio, train your Brand Memory (RAG) so AI matches your exact voice, and connect Social Channels for one-click auto-publishing.",
  },
  {
    target: '[data-tour="workspace-switcher"]',
    icon: Layers,
    badge: "All Set",
    title: "Switch Clients & Workspaces Anytime",
    description:
      "Managing multiple businesses or clients? Switch between workspaces here—each workspace keeps its own calendar, brand memory, quotas, and connected channels. You're ready to roll!",
  },
];

export default function OnboardingTour({ user, hasWorkspace }) {
  const [open, setOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState(null);

  const storageKey = user
    ? `go_studio_tour_done_v1_${user.id || user.email}`
    : null;

  useEffect(() => {
    if (!storageKey || !hasWorkspace) return;
    try {
      const done = window.localStorage.getItem(storageKey);
      if (!done) {
        const timer = setTimeout(() => {
          setStepIdx(0);
          setOpen(true);
        }, 650);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [storageKey, hasWorkspace]);

  const measureTarget = useCallback(() => {
    if (!open) return;
    const step = TOUR_STEPS[stepIdx];
    if (!step?.target) {
      setRect(null);
      return;
    }
    const el = document.querySelector(step.target);
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) {
      setRect(null);
      return;
    }
    el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    setRect({
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
    });
  }, [open, stepIdx]);

  useEffect(() => {
    measureTarget();
    window.addEventListener("resize", measureTarget);
    window.addEventListener("scroll", measureTarget, true);
    return () => {
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget, true);
    };
  }, [measureTarget]);

  const finishTour = useCallback(() => {
    if (storageKey) {
      try {
        window.localStorage.setItem(storageKey, "done");
      } catch {
        // Ignore storage errors
      }
    }
    setOpen(false);
  }, [storageKey]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") finishTour();
      if (e.key === "ArrowRight") {
        setStepIdx((prev) =>
          prev < TOUR_STEPS.length - 1 ? prev + 1 : prev,
        );
      }
      if (e.key === "ArrowLeft") {
        setStepIdx((prev) => (prev > 0 ? prev - 1 : prev));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, finishTour]);

  if (!open) return null;

  const step = TOUR_STEPS[stepIdx];
  const Icon = step.icon;
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === TOUR_STEPS.length - 1;
  const progressPct = Math.round(((stepIdx + 1) / TOUR_STEPS.length) * 100);

  // Position tooltip cleanly to the right of sidebar targets on desktop, or centered otherwise
  const cardStyle = (() => {
    if (!rect || typeof window === "undefined" || window.innerWidth < 1024) {
      return {
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      };
    }
    const cardWidth = 390;
    const cardHeight = 290;
    const left = Math.min(
      rect.left + rect.width + 20,
      window.innerWidth - cardWidth - 24,
    );
    const top = Math.max(
      24,
      Math.min(rect.top - 12, window.innerHeight - cardHeight - 24),
    );
    return { top: `${top}px`, left: `${left}px` };
  })();

  return (
    <div className="fixed inset-0 z-[70]">
      {/* Spotlight Cutout or Full Backdrop */}
      {rect ? (
        <>
          <div
            className="fixed inset-0"
            onClick={finishTour}
            style={{ background: "transparent" }}
          />
          <div
            className="fixed rounded-xl pointer-events-none transition-all duration-300"
            style={{
              top: rect.top - 6,
              left: rect.left - 6,
              width: rect.width + 12,
              height: rect.height + 12,
              boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.72)",
              border: "2px solid var(--accent)",
            }}
          />
        </>
      ) : (
        <div
          className="fixed inset-0"
          style={{
            background: "rgba(0, 0, 0, 0.72)",
            backdropFilter: "blur(4px)",
          }}
        />
      )}

      {/* Floating Tour Card */}
      <div
        className="fixed z-[75] w-[calc(100vw-2rem)] max-w-[390px] rounded-2xl border shadow-2xl overflow-hidden transition-all duration-300"
        style={{
          ...cardStyle,
          background: "var(--surface)",
          borderColor: "var(--border-strong)",
          color: "var(--text)",
        }}
      >
        {/* Top Progress Bar */}
        <div className="h-1 w-full" style={{ background: "var(--well)" }}>
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              background: "var(--accent)",
            }}
          />
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  background: "color-mix(in srgb, var(--accent) 16%, var(--well))",
                  color: "var(--accent-text)",
                }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider block"
                  style={{ color: "var(--accent-text)" }}
                >
                  {step.badge}
                </span>
                <span
                  className="text-[11px]"
                  style={{ color: "var(--muted)" }}
                >
                  {stepIdx + 1} of {TOUR_STEPS.length}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={finishTour}
              className="ds-btn !p-1.5"
              title="Skip tour"
              aria-label="Close tour"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base font-semibold leading-snug">
              {step.title}
            </h3>
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--muted)" }}
            >
              {step.description}
            </p>
          </div>

          {/* Step Dots */}
          <div className="flex items-center gap-1.5 pt-1">
            {TOUR_STEPS.map((_, i) => (
              <span
                key={i}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: i === stepIdx ? "20px" : "6px",
                  background:
                    i <= stepIdx ? "var(--accent)" : "var(--border-strong)",
                }}
              />
            ))}
          </div>

          {/* Footer Navigation */}
          <div
            className="pt-3 border-t flex items-center justify-between gap-2"
            style={{ borderColor: "var(--border)" }}
          >
            <button
              type="button"
              onClick={finishTour}
              className="text-xs font-medium hover:underline"
              style={{ color: "var(--muted)" }}
            >
              Skip tour
            </button>

            <div className="flex items-center gap-2">
              {!isFirst && (
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  className="ds-btn text-xs py-1.5 px-3"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
              )}

              {isLast ? (
                <button
                  type="button"
                  onClick={finishTour}
                  className="ds-btn ds-btn-primary text-xs py-1.5 px-4"
                >
                  <Check className="h-3.5 w-3.5" /> Finish Tour
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))
                  }
                  className="ds-btn ds-btn-primary text-xs py-1.5 px-4"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
