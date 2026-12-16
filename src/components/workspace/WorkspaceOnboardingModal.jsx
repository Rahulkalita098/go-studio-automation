"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  CalendarDays,
  Briefcase,
  ArrowRight,
  ArrowLeft,
  Check,
  SkipForward,
  Loader2,
  X,
  Rocket,
} from "lucide-react";
import { createWorkspace, saveBusinessProfile } from "@/lib/workspaceApi";
import {
  generateCalendarVersions,
  selectCalendarVersion,
} from "@/lib/automationApi";
import { errorMessage } from "@/lib/api";

const TIMEZONES = [
  "Asia/Kolkata",
  "UTC",
  "Asia/Dubai",
  "Asia/Singapore",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Australia/Sydney",
];

const INDUSTRIES = [
  "Food & Beverage / Cafe",
  "Retail & E-Commerce",
  "Healthcare & Clinic",
  "Beauty, Salon & Wellness",
  "Real Estate & Interior Design",
  "Travel & Hospitality",
  "Education & Coaching",
  "Tech & SaaS",
  "Marketing & Creative Agency",
  "Fitness & Gym",
  "Other",
];

const BRAND_TONES = [
  { value: "FRIENDLY", label: "Friendly & Warm" },
  { value: "PROFESSIONAL", label: "Professional & Trustworthy" },
  { value: "BOLD", label: "Bold & High-Energy" },
  { value: "LUXURY", label: "Luxury & Premium" },
  { value: "PLAYFUL", label: "Playful & Witty" },
  { value: "EDUCATIONAL", label: "Educational & Expert" },
];

const CONTENT_MIX_OPTIONS = [
  {
    id: "BALANCED",
    label: "Balanced Mix",
    desc: "Images, carousels & short videos",
  },
  {
    id: "VISUAL_CAROUSEL",
    label: "Graphics & Carousels",
    desc: "High-save educational & product slides",
  },
  {
    id: "VIDEO_FIRST",
    label: "Reels & Video First",
    desc: "Short-form video & hooks priority",
  },
  {
    id: "PROMO_LEADS",
    label: "Offers & Conversions",
    desc: "Direct offers, reviews & CTAs",
  },
];

const GOAL_PRESETS = [
  "Grow brand awareness & local reach",
  "Launch signature products & seasonal offers",
  "Educate audience & build authority",
  "Drive inquiries, bookings & footfall",
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const INITIAL_WS_FORM = {
  name: "",
  timezone: "Asia/Kolkata",
  industry: "",
  location: "",
  brandTone: "FRIENDLY",
  website: "",
  targetAudience: "",
  productsServices: "",
  description: "",
  brandGuidelines: "",
};

export default function WorkspaceOnboardingModal({
  open,
  onClose,
  firstLogin = false,
  onSuccess,
}) {
  const router = useRouter();
  const now = new Date();

  const [step, setStep] = useState(1); // 1 = First-Month Calendar (skippable), 2 = Create Workspace & Brand
  const [skipCalendar, setSkipCalendar] = useState(false);

  const [calendarForm, setCalendarForm] = useState({
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    goal: "",
    contentMix: "BALANCED",
    applyMode: "AUTO_FILL", // AUTO_FILL | COMPARE_3
  });

  const [wsForm, setWsForm] = useState(INITIAL_WS_FORM);
  const [busyStep, setBusyStep] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setStep(1);
      setSkipCalendar(false);
      setError("");
      setBusyStep("");
    }
  }, [open]);

  if (!open) return null;

  const isBusy = Boolean(busyStep);
  const selectedMonthLabel = `${MONTHS[calendarForm.month - 1]} ${calendarForm.year}`;

  function handleContinueFromStep1() {
    setSkipCalendar(false);
    setError("");
    setStep(2);
  }

  function handleSkipStep1() {
    setSkipCalendar(true);
    setError("");
    setStep(2);
  }

  async function handleFinalSubmit(e) {
    e.preventDefault();
    setError("");

    if (wsForm.name.trim().length < 2) {
      setError("Please enter a business or client name (at least 2 characters).");
      return;
    }

    try {
      // 1. Create workspace
      setBusyStep("Creating your workspace...");
      const created = await createWorkspace({
        name: wsForm.name.trim(),
        timezone: wsForm.timezone,
      });

      // 2. Save Business Profile (Brand Memory) if any brand field is provided
      const hasBrandInfo = [
        wsForm.industry,
        wsForm.website,
        wsForm.description,
        wsForm.targetAudience,
        wsForm.productsServices,
        wsForm.brandGuidelines,
        wsForm.location,
      ].some((v) => v && v.trim().length > 0);

      if (hasBrandInfo || wsForm.brandTone) {
        setBusyStep("Saving brand profile & memory...");
        try {
          await saveBusinessProfile(created.id, {
            industry: wsForm.industry.trim(),
            website: wsForm.website.trim(),
            description: wsForm.description.trim(),
            targetAudience: wsForm.targetAudience.trim(),
            brandTone: wsForm.brandTone || "FRIENDLY",
            productsServices: wsForm.productsServices.trim(),
            brandGuidelines: wsForm.brandGuidelines.trim(),
            location: wsForm.location.trim(),
          });
        } catch {
          // Non-fatal: workspace is already created
        }
      }

      // 3. Generate first-month calendar if Step 1 was not skipped
      let targetRoute = `/w/${created.id}/calendar`;
      let statusMessage = `Workspace "${created.name}" created!`;

      if (!skipCalendar) {
        setBusyStep(`Generating ${selectedMonthLabel} AI calendar...`);
        const mixLabel =
          CONTENT_MIX_OPTIONS.find((m) => m.id === calendarForm.contentMix)
            ?.label || "Balanced Mix";
        const promptParts = [
          `Plan the first month (${selectedMonthLabel}) social media calendar for ${wsForm.name.trim()}.`,
          calendarForm.goal.trim()
            ? `Primary goal: ${calendarForm.goal.trim()}.`
            : "Primary goal: Build awareness, engagement, and steady inquiries.",
          `Preferred content mix: ${mixLabel}.`,
        ];

        try {
          const versions = await generateCalendarVersions(created.id, {
            prompt: promptParts.join(" "),
            versionsCount: 3,
            year: Number(calendarForm.year),
            month: Number(calendarForm.month),
          });

          if (
            calendarForm.applyMode === "AUTO_FILL" &&
            Array.isArray(versions) &&
            versions.length > 0
          ) {
            setBusyStep("Placing posts onto your calendar dates...");
            const committed = await selectCalendarVersion(
              created.id,
              versions[0].planId,
            );
            statusMessage = `Workspace "${created.name}" ready with ${committed.createdConceptPosts} posts planned for ${selectedMonthLabel}!`;
            targetRoute = `/w/${created.id}/calendar`;
          } else {
            statusMessage = `Workspace "${created.name}" created! Compare your 3 AI plans for ${selectedMonthLabel}.`;
            targetRoute = `/w/${created.id}/studio/ai`;
          }
        } catch {
          statusMessage = `Workspace "${created.name}" created! You can build your ${selectedMonthLabel} calendar anytime from the Calendar page.`;
          targetRoute = `/w/${created.id}/calendar`;
        }
      }

      if (onSuccess) {
        await onSuccess(created, statusMessage);
      }

      setWsForm(INITIAL_WS_FORM);
      setBusyStep("");
      if (onClose) onClose();
      router.push(targetRoute);
    } catch (err) {
      setError(errorMessage(err));
      setBusyStep("");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0, 0, 0, 0.72)", backdropFilter: "blur(4px)" }}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        style={{
          background: "var(--surface)",
          borderColor: "var(--border-strong)",
          color: "var(--text)",
        }}
      >
        {/* Top Stepper Header */}
        <div
          className="px-6 py-4 border-b space-y-3"
          style={{ borderColor: "var(--border)", background: "var(--well)" }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--accent-text)" }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {firstLogin ? "Welcome to GO Studio" : "New Client Setup"}
                </span>
              </div>
              <h2 className="text-lg font-semibold mt-0.5">
                {step === 1
                  ? "Step 1: Plan Your First Month Calendar"
                  : "Step 2: Create Workspace & Brand Profile"}
              </h2>
            </div>

            {!firstLogin && (
              <button
                type="button"
                disabled={isBusy}
                onClick={onClose}
                className="ds-btn !p-1.5"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* 2-Step Progress Indicator */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setStep(1)}
              className="flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition"
              style={{
                borderColor: step === 1 ? "var(--accent)" : "var(--border)",
                background:
                  step === 1
                    ? "color-mix(in srgb, var(--accent) 12%, var(--surface))"
                    : "var(--surface)",
              }}
            >
              <span
                className="h-6 w-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                style={{
                  background:
                    step === 1 || !skipCalendar
                      ? "var(--accent)"
                      : "var(--well)",
                  color:
                    step === 1 || !skipCalendar
                      ? "var(--accent-ink)"
                      : "var(--muted)",
                }}
              >
                {step === 2 ? <Check className="h-3.5 w-3.5" /> : "1"}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">
                  First-Month Calendar
                </p>
                <p
                  className="text-[10px] truncate"
                  style={{ color: "var(--muted)" }}
                >
                  {step === 2
                    ? skipCalendar
                      ? "Skipped (set up later)"
                      : selectedMonthLabel
                    : "Optional · Skippable"}
                </p>
              </div>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => setStep(2)}
              className="flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition"
              style={{
                borderColor: step === 2 ? "var(--accent)" : "var(--border)",
                background:
                  step === 2
                    ? "color-mix(in srgb, var(--accent) 12%, var(--surface))"
                    : "var(--surface)",
              }}
            >
              <span
                className="h-6 w-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                style={{
                  background: step === 2 ? "var(--accent)" : "var(--well)",
                  color: step === 2 ? "var(--accent-ink)" : "var(--muted)",
                }}
              >
                2
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">
                  Create Workspace
                </p>
                <p
                  className="text-[10px] truncate"
                  style={{ color: "var(--muted)" }}
                >
                  Business, timezone & brand info
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div
              role="alert"
              className="ds-well p-3.5 text-xs font-medium border"
              style={{
                color: "var(--c-err)",
                borderColor: "var(--c-err)",
              }}
            >
              {error}
            </div>
          )}

          {step === 1 ? (
            /* ================= STEP 1: FIRST MONTH CALENDAR ================= */
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  Want GO Studio AI to build your entire first-month content calendar as soon as your workspace is created? Configure it below, or skip this step and jump straight to creating your workspace.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                    Target Month
                  </span>
                  <select
                    className="ds-input text-xs"
                    value={calendarForm.month}
                    onChange={(e) =>
                      setCalendarForm({
                        ...calendarForm,
                        month: Number(e.target.value),
                      })
                    }
                  >
                    {MONTHS.map((m, idx) => (
                      <option key={m} value={idx + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium block">Year</span>
                  <select
                    className="ds-input text-xs"
                    value={calendarForm.year}
                    onChange={(e) =>
                      setCalendarForm({
                        ...calendarForm,
                        year: Number(e.target.value),
                      })
                    }
                  >
                    {[now.getFullYear(), now.getFullYear() + 1].map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium block">
                  First-Month Goal or Campaign Theme
                </label>
                <input
                  type="text"
                  className="ds-input text-xs"
                  placeholder="e.g. Launch winter menu, holiday offers & daily brand stories..."
                  value={calendarForm.goal}
                  onChange={(e) =>
                    setCalendarForm({ ...calendarForm, goal: e.target.value })
                  }
                />
                <div className="flex flex-wrap gap-1.5">
                  {GOAL_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setCalendarForm({ ...calendarForm, goal: preset })
                      }
                      className="ds-well px-2.5 py-1 rounded-full text-[11px] hover:opacity-80 transition"
                      style={{ color: "var(--muted)" }}
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium block">
                  Preferred Content Mix
                </span>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {CONTENT_MIX_OPTIONS.map((opt) => {
                    const active = calendarForm.contentMix === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setCalendarForm({
                            ...calendarForm,
                            contentMix: opt.id,
                          })
                        }
                        className="p-3 rounded-xl border text-left transition"
                        style={{
                          borderColor: active
                            ? "var(--accent)"
                            : "var(--border)",
                          background: active
                            ? "color-mix(in srgb, var(--accent) 12%, var(--well))"
                            : "var(--well)",
                        }}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div
                          className="text-[11px] mt-0.5"
                          style={{ color: "var(--muted)" }}
                        >
                          {opt.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium block">
                  How should we apply the AI plan?
                </span>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {[
                    {
                      id: "AUTO_FILL",
                      title: "Auto-fill calendar immediately",
                      desc: "Places dated concept posts directly onto your calendar right away.",
                    },
                    {
                      id: "COMPARE_3",
                      title: "Let me compare 3 AI versions",
                      desc: "Generates 3 strategies so you can review and pick your favorite.",
                    },
                  ].map((mode) => {
                    const active = calendarForm.applyMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() =>
                          setCalendarForm({
                            ...calendarForm,
                            applyMode: mode.id,
                          })
                        }
                        className="p-3 rounded-xl border text-left transition"
                        style={{
                          borderColor: active
                            ? "var(--accent)"
                            : "var(--border)",
                          background: active
                            ? "color-mix(in srgb, var(--accent) 12%, var(--well))"
                            : "var(--well)",
                        }}
                      >
                        <div className="text-xs font-semibold">{mode.title}</div>
                        <div
                          className="text-[11px] mt-0.5"
                          style={{ color: "var(--muted)" }}
                        >
                          {mode.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* ================= STEP 2: CREATE WORKSPACE & BRAND ================= */
            <form
              id="onboarding-ws-form"
              onSubmit={handleFinalSubmit}
              className="space-y-4"
              noValidate
            >
              {/* Status summary of Step 1 */}
              <div className="ds-well px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span style={{ color: "var(--muted)" }}>
                  {skipCalendar ? (
                    <>First-month calendar generation: <strong>Skipped</strong></>
                  ) : (
                    <>
                      First-month calendar:{" "}
                      <strong style={{ color: "var(--accent-text)" }}>
                        {selectedMonthLabel}
                      </strong>{" "}
                      ({calendarForm.applyMode === "AUTO_FILL" ? "Auto-fill" : "Compare 3 versions"})
                    </>
                  )}
                </span>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setStep(1)}
                  className="underline text-[11px] font-medium shrink-0"
                  style={{ color: "var(--accent-text)" }}
                >
                  Change
                </button>
              </div>

              {/* Core Workspace Settings */}
              <div className="grid sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium block">
                    Business or client name *
                  </span>
                  <input
                    required
                    disabled={isBusy}
                    className="ds-input text-xs"
                    placeholder="e.g. Fantastea, Brew & Bloom"
                    value={wsForm.name}
                    onChange={(e) =>
                      setWsForm({ ...wsForm, name: e.target.value })
                    }
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium block">Timezone *</span>
                  <select
                    disabled={isBusy}
                    className="ds-input text-xs"
                    value={wsForm.timezone}
                    onChange={(e) =>
                      setWsForm({ ...wsForm, timezone: e.target.value })
                    }
                  >
                    {TIMEZONES.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                  <span
                    className="text-[11px] block"
                    style={{ color: "var(--muted)" }}
                  >
                    Scheduled posts use this timezone by default.
                  </span>
                </label>
              </div>

              {/* Brand Identity Fields */}
              <div
                className="pt-3 border-t space-y-3.5"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="flex items-center gap-2">
                  <Briefcase
                    className="h-3.5 w-3.5"
                    style={{ color: "var(--accent)" }}
                  />
                  <span className="text-xs font-semibold">
                    Brand Details (Powers AI Calendar & Content Generation)
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium block">
                      Industry / Niche
                    </span>
                    <select
                      disabled={isBusy}
                      className="ds-input text-xs"
                      value={wsForm.industry}
                      onChange={(e) =>
                        setWsForm({ ...wsForm, industry: e.target.value })
                      }
                    >
                      <option value="">Select industry...</option>
                      {INDUSTRIES.map((ind) => (
                        <option key={ind} value={ind}>
                          {ind}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium block">Brand Tone</span>
                    <select
                      disabled={isBusy}
                      className="ds-input text-xs"
                      value={wsForm.brandTone}
                      onChange={(e) =>
                        setWsForm({ ...wsForm, brandTone: e.target.value })
                      }
                    >
                      {BRAND_TONES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium block">
                      Location / City
                    </span>
                    <input
                      disabled={isBusy}
                      className="ds-input text-xs"
                      placeholder="e.g. Guwahati, Assam"
                      value={wsForm.location}
                      onChange={(e) =>
                        setWsForm({ ...wsForm, location: e.target.value })
                      }
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium block">
                      Website (Optional)
                    </span>
                    <input
                      disabled={isBusy}
                      className="ds-input text-xs"
                      placeholder="https://yourbusiness.com"
                      value={wsForm.website}
                      onChange={(e) =>
                        setWsForm({ ...wsForm, website: e.target.value })
                      }
                    />
                  </label>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium block">
                      Target Audience
                    </span>
                    <input
                      disabled={isBusy}
                      className="ds-input text-xs"
                      placeholder="e.g. Tea lovers, students & young professionals"
                      value={wsForm.targetAudience}
                      onChange={(e) =>
                        setWsForm({ ...wsForm, targetAudience: e.target.value })
                      }
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium block">
                      Core Products / Services
                    </span>
                    <input
                      disabled={isBusy}
                      className="ds-input text-xs"
                      placeholder="e.g. Boba tea, matcha, seasonal drinks"
                      value={wsForm.productsServices}
                      onChange={(e) =>
                        setWsForm({
                          ...wsForm,
                          productsServices: e.target.value,
                        })
                      }
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium block">
                    Short Business Description
                  </span>
                  <textarea
                    rows={2}
                    disabled={isBusy}
                    className="ds-input text-xs"
                    placeholder="What makes your business special? Our AI agents use this to write tailored posts..."
                    value={wsForm.description}
                    onChange={(e) =>
                      setWsForm({ ...wsForm, description: e.target.value })
                    }
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium block">
                    Brand Rules / Guidelines (Optional)
                  </span>
                  <input
                    disabled={isBusy}
                    className="ds-input text-xs"
                    placeholder="e.g. Keep captions crisp, avoid heavy sales slang, always include a CTA"
                    value={wsForm.brandGuidelines}
                    onChange={(e) =>
                      setWsForm({ ...wsForm, brandGuidelines: e.target.value })
                    }
                  />
                </label>
              </div>
            </form>
          )}
        </div>

        {/* Footer Controls */}
        <div
          className="px-6 py-4 border-t flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: "var(--border)", background: "var(--well)" }}
        >
          {step === 1 ? (
            <>
              <div className="flex items-center gap-2">
                {!firstLogin && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="ds-btn text-xs"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSkipStep1}
                  className="ds-btn text-xs"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  Skip Step 1
                </button>
              </div>

              <button
                type="button"
                onClick={handleContinueFromStep1}
                className="ds-btn ds-btn-primary text-xs"
              >
                Continue to Workspace Setup
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setStep(1)}
                className="ds-btn text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>

              <div className="flex items-center gap-2">
                {!firstLogin && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={onClose}
                    className="ds-btn text-xs"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  form="onboarding-ws-form"
                  disabled={isBusy}
                  className="ds-btn ds-btn-primary text-xs"
                >
                  {isBusy ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>{busyStep}</span>
                    </>
                  ) : (
                    <>
                      <Rocket className="h-3.5 w-3.5" />
                      <span>
                        {skipCalendar
                          ? "Create Workspace"
                          : "Create Workspace & Generate Calendar"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
