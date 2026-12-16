"use client";

import { useState, useMemo } from "react";
import { errorMessage } from "@/lib/api";
import {
  buildCustomAiCalendar,
  commitCalendarItemsToDrafts,
} from "@/lib/aiApi";

const FORMATS = [
  { value: "GRAPHIC_POST", label: "Graphic Post" },
  { value: "CAROUSEL", label: "Carousel" },
  { value: "SHORT_VIDEO", label: "Short Video / Reel" },
  { value: "MIXED", label: "Mixed Formats" },
];

const PLATFORMS = ["INSTAGRAM", "LINKEDIN", "FACEBOOK", "YOUTUBE"];

const DATE_MODES = [
  {
    id: "AI_RECOMMENDED",
    label: "AI Recommended",
    desc: "AI picks the best days & spacing",
  },
  {
    id: "EVEN_AI",
    label: "Even Dates (AI)",
    desc: "AI picks best even dates (2, 4, 6...)",
  },
  {
    id: "ODD_AI",
    label: "Odd Dates (AI)",
    desc: "AI picks best odd dates (1, 3, 5...)",
  },
  {
    id: "MANUAL",
    label: "Manual Multi-Date",
    desc: "Pick exact dates on the calendar",
  },
];

export default function AiCalendarBuilderModal({
  open,
  onClose,
  workspaceId,
  year,
  month, // 1-12
  monthLabel,
  allowedPlatforms = ["FACEBOOK", "INSTAGRAM"],
  onCalendarBuilt,
}) {
  const availablePlatforms =
    allowedPlatforms && allowedPlatforms.length > 0
      ? allowedPlatforms
      : PLATFORMS;
  const [postCount, setPostCount] = useState(10);
  const [contentFormat, setContentFormat] = useState("GRAPHIC_POST");
  const [dateMode, setDateMode] = useState("AI_RECOMMENDED");
  const [selectedPlatforms, setSelectedPlatforms] = useState(
    () => availablePlatforms.slice(0, 2),
  );

  const [selectedDates, setSelectedDates] = useState([]);
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewItems, setPreviewItems] = useState([]);
  const [error, setError] = useState("");

  const todayIso = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }, []);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month - 1, 1).getDay();
    const totalDays = new Date(year, month, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) {
      const iso = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, iso, isPast: iso < todayIso });
    }
    return cells;
  }, [year, month, todayIso]);

  if (!open) return null;

  const toggleDate = (cell) => {
    if (dateMode !== "MANUAL" || cell.isPast) return;
    setSelectedDates((prev) =>
      prev.includes(cell.iso)
        ? prev.filter((d) => d !== cell.iso)
        : prev.length < postCount
          ? [...prev, cell.iso].sort()
          : prev,
    );
  };

  const togglePlatform = (p) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p)
        ? prev.length > 1
          ? prev.filter((x) => x !== p)
          : prev
        : [...prev, p],
    );
  };

  const handleGenerate = async () => {
    setError("");
    if (dateMode === "MANUAL" && selectedDates.length === 0) {
      setError("Please select at least one upcoming date on the calendar.");
      return;
    }
    setLoading(true);
    try {
      const res = await buildCustomAiCalendar(workspaceId, {
        year: Number(year),
        month: Number(month),
        postCount: Number(postCount),
        contentFormat,
        dateMode,
        selectedDates,
        platforms: selectedPlatforms,
        goal,
      });
      setPreviewItems(res.items || []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToCalendar = async () => {
    setSaving(true);
    setError("");
    try {
      await commitCalendarItemsToDrafts(workspaceId, previewItems);
      setPreviewItems([]);
      onCalendarBuilt?.();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0, 0, 0, 0.65)", backdropFilter: "blur(3px)" }}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto"
        style={{
          background: "var(--surface)",
          borderColor: "var(--border-strong)",
          color: "var(--text)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-4 border-b pb-4"
          style={{ borderColor: "var(--border)" }}
        >
          <div>
            <h3 className="font-semibold text-lg">
              AI Calendar Builder — {monthLabel}
            </h3>
            <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
              Configure your post quota, format, and date strategy (Manual,
              Even, Odd, or AI Recommended).
            </p>
          </div>
          <button
            type="button"
            className="ds-btn !p-1.5"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {error && (
          <div
            className="rounded-lg border px-4 py-3 text-sm"
            style={{
              borderColor: "var(--c-err)",
              color: "var(--c-err)",
              background: "color-mix(in srgb, var(--c-err) 10%, var(--surface))",
            }}
          >
            {error}
          </div>
        )}

        {previewItems.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Plan Config */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span
                    className="text-xs font-medium block mb-1.5"
                    style={{ color: "var(--muted)" }}
                  >
                    Number of Posts
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    className="ds-input"
                    value={postCount}
                    onChange={(e) => setPostCount(Number(e.target.value))}
                  />
                </label>

                <label className="block">
                  <span
                    className="text-xs font-medium block mb-1.5"
                    style={{ color: "var(--muted)" }}
                  >
                    Content Format
                  </span>
                  <select
                    className="ds-input"
                    value={contentFormat}
                    onChange={(e) => setContentFormat(e.target.value)}
                  >
                    {FORMATS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <span
                  className="text-xs font-medium block mb-1.5"
                  style={{ color: "var(--muted)" }}
                >
                  Platforms
                </span>
                <div className="flex flex-wrap gap-2">
                  {PLATFORMS.map((p) => {
                    const active = selectedPlatforms.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => togglePlatform(p)}
                        className={`ds-btn !py-1.5 !px-3 text-xs ${
                          active ? "ds-btn-primary" : ""
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span
                  className="text-xs font-medium block mb-1.5"
                  style={{ color: "var(--muted)" }}
                >
                  Date Selection Mode
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {DATE_MODES.map((m) => {
                    const active = dateMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setDateMode(m.id)}
                        className="text-left p-3 rounded-xl border transition"
                        style={{
                          borderColor: active
                            ? "var(--accent)"
                            : "var(--border)",
                          background: active
                            ? "color-mix(in srgb, var(--accent) 12%, var(--well))"
                            : "var(--well)",
                        }}
                      >
                        <div className="font-semibold text-xs">{m.label}</div>
                        <div
                          className="text-[11px] mt-0.5"
                          style={{ color: "var(--muted)" }}
                        >
                          {m.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block">
                <span
                  className="text-xs font-medium block mb-1.5"
                  style={{ color: "var(--muted)" }}
                >
                  Monthly Goal (Optional)
                </span>
                <input
                  type="text"
                  placeholder="e.g. Holiday product launch & brand awareness"
                  className="ds-input"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                />
              </label>
            </div>

            {/* Right: Interactive Mini Calendar */}
            <div
              className="rounded-xl border p-4"
              style={{
                background: "var(--well)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold text-sm">{monthLabel}</span>
                <span
                  className="pill text-[11px]"
                  style={{
                    color:
                      dateMode === "MANUAL"
                        ? "var(--accent-text)"
                        : "var(--muted)",
                  }}
                >
                  {dateMode === "MANUAL"
                    ? `${selectedDates.length} / ${postCount} selected`
                    : dateMode === "EVEN_AI"
                      ? "Even dates highlighted"
                      : dateMode === "ODD_AI"
                        ? "Odd dates highlighted"
                        : "AI will pick optimal dates"}
                </span>
              </div>

              <div
                className="grid grid-cols-7 gap-1 text-center text-[11px] mb-2"
                style={{ color: "var(--muted)" }}
              >
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {calendarCells.map((cell, idx) => {
                  if (!cell) return <div key={`empty-${idx}`} />;
                  const isSelected = selectedDates.includes(cell.iso);
                  const isEvenHighlight =
                    !cell.isPast && dateMode === "EVEN_AI" && cell.day % 2 === 0;
                  const isOddHighlight =
                    !cell.isPast && dateMode === "ODD_AI" && cell.day % 2 !== 0;

                  let style = {
                    background: "var(--surface)",
                    borderColor: "var(--border)",
                    color: "var(--text)",
                  };

                  if (cell.isPast) {
                    style = {
                      background: "transparent",
                      borderColor: "transparent",
                      color: "var(--muted)",
                      opacity: 0.35,
                    };
                  } else if (isSelected) {
                    style = {
                      background: "var(--accent)",
                      borderColor: "var(--accent)",
                      color: "var(--accent-ink)",
                    };
                  } else if (isEvenHighlight || isOddHighlight) {
                    style = {
                      background:
                        "color-mix(in srgb, var(--accent) 16%, var(--surface))",
                      borderColor: "var(--accent)",
                      color: "var(--accent-text)",
                    };
                  }

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      disabled={dateMode !== "MANUAL" || cell.isPast}
                      onClick={() => toggleDate(cell)}
                      className="h-8 rounded-lg text-xs font-medium border transition"
                      style={style}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Preview Generated Plan */
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            <div
              className="rounded-lg border px-4 py-3 text-sm"
              style={{
                borderColor: "var(--c-ok)",
                color: "var(--c-ok)",
                background: "color-mix(in srgb, var(--c-ok) 10%, var(--surface))",
              }}
            >
              Generated {previewItems.length} posts for {monthLabel}. Review and
              save them to your calendar.
            </div>
            {previewItems.map((item) => (
              <div
                key={item.tempId}
                className="p-3.5 rounded-xl border flex justify-between gap-4"
                style={{
                  background: "var(--well)",
                  borderColor: "var(--border)",
                }}
              >
                <div>
                  <div className="font-semibold text-sm">{item.title}</div>
                  <p
                    className="text-xs mt-1"
                    style={{ color: "var(--muted)" }}
                  >
                    {item.masterCaption}
                  </p>
                  <div
                    className="text-[11px] mt-1.5"
                    style={{ color: "var(--accent-text)" }}
                  >
                    {item.aiReason}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="pill text-xs">
                    {new Date(item.suggestedDate).toLocaleDateString()}
                  </div>
                  <div
                    className="text-[11px] mt-1"
                    style={{ color: "var(--muted)" }}
                  >
                    {item.platforms.join(", ")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Actions */}
        <div
          className="flex justify-end gap-2 border-t pt-4"
          style={{ borderColor: "var(--border)" }}
        >
          {previewItems.length === 0 ? (
            <>
              <button type="button" className="ds-btn" onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className="ds-btn ds-btn-primary"
                onClick={handleGenerate}
                disabled={loading}
              >
                {loading
                  ? "Analyzing & Building..."
                  : `Generate ${postCount} Posts`}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="ds-btn"
                onClick={() => setPreviewItems([])}
              >
                Back to Edit
              </button>
              <button
                type="button"
                className="ds-btn ds-btn-primary"
                onClick={handleSaveToCalendar}
                disabled={saving}
              >
                {saving ? "Saving to Calendar..." : "Save All to Calendar"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}