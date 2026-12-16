"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  X,
  Wand2,
  Eye,
  RefreshCw,
  Sliders,
  Pencil,
  Trash2,
  Save,
  Loader2,
  Clock,
  Sparkles,
  Image as ImageIcon,
  Film,
  CalendarDays,
  Megaphone,
} from "lucide-react";

const STATUS_STYLE = {
  DRAFT: {
    label: "Concept (Not Generated)",
    bg: "#dc2626",
    text: "#ffffff",
    dot: "#ef4444",
  },
  PENDING_APPROVAL: {
    label: "Generated (Needs Approval)",
    bg: "#f87171",
    text: "#111827",
    dot: "#fca5a5",
  },
  APPROVED: {
    label: "Approved / Scheduled",
    bg: "#f97316",
    text: "#ffffff",
    dot: "#fb923c",
  },
  SCHEDULED: {
    label: "Approved / Scheduled",
    bg: "#f97316",
    text: "#ffffff",
    dot: "#fb923c",
  },
  PUBLISHING: {
    label: "Publishing...",
    bg: "#f97316",
    text: "#ffffff",
    dot: "#fb923c",
  },
  PUBLISHED: {
    label: "Published",
    bg: "#16a34a",
    text: "#ffffff",
    dot: "#4ade80",
  },
  FAILED: {
    label: "Failed",
    bg: "#111827",
    text: "#ffffff",
    dot: "#9ca3af",
  },
  CANCELLED: {
    label: "Cancelled",
    bg: "#6b7280",
    text: "#ffffff",
    dot: "#9ca3af",
  },
};

export default function CalendarDayModal({
  open,
  selectedDay,
  posts = [],
  workspaceId,
  allowedPlatforms = ["FACEBOOK"],
  editable = false,
  addingOnDay = false,
  setAddingOnDay,
  newDayPost,
  setNewDayPost,
  editingPostId,
  setEditingPostId,
  editForm,
  setEditForm,
  savingEdit = false,
  busyPostId = null,
  onClose,
  onStartAdd,
  onCreatePost,
  onStartEdit,
  onSaveEdit,
  onQueueSingle,
  onDeletePost,
  onOpenReview,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !selectedDay) return null;

  const monthShort = selectedDay.toLocaleDateString([], { month: "short" }).toUpperCase();
  const dayNum = selectedDay.getDate();
  const weekdayLabel = selectedDay.toLocaleDateString([], { weekday: "long" });
  const fullDateLabel = selectedDay.toLocaleDateString([], {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const conceptCount = posts.filter((p) => p.status === "DRAFT").length;
  const reviewCount = posts.filter((p) => p.status === "PENDING_APPROVAL").length;
  const scheduledCount = posts.filter((p) =>
    ["APPROVED", "SCHEDULED", "PUBLISHED"].includes(p.status),
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      style={{
        background: "rgba(0, 0, 0, 0.72)",
        backdropFilter: "blur(6px)",
      }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] rounded-2xl border shadow-2xl overflow-hidden flex flex-col"
        style={{
          background: "var(--surface)",
          borderColor: "var(--border-strong)",
          color: "var(--text)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Stylish Sticky Header */}
        <div
          className="px-6 py-5 border-b flex flex-wrap items-center justify-between gap-4 shrink-0"
          style={{
            borderColor: "var(--border)",
            background:
              "linear-gradient(180deg, color-mix(in srgb, var(--accent) 8%, var(--well)) 0%, var(--well) 100%)",
          }}
        >
          <div className="flex items-center gap-4 min-w-0">
            {/* Calendar Date Badge */}
            <div
              className="h-14 w-14 rounded-2xl border flex flex-col items-center justify-center shrink-0 shadow-sm"
              style={{
                background: "var(--surface)",
                borderColor: "color-mix(in srgb, var(--accent) 45%, var(--border))",
              }}
            >
              <span
                className="text-[10px] font-bold tracking-wider"
                style={{ color: "var(--accent-text)" }}
              >
                {monthShort}
              </span>
              <span className="text-xl font-bold leading-none mt-0.5">
                {dayNum}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold tracking-tight truncate">
                  {weekdayLabel}, {fullDateLabel}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
                <span className="pill text-[11px]">
                  {posts.length} {posts.length === 1 ? "post" : "posts"}
                </span>
                {conceptCount > 0 && (
                  <span
                    className="pill text-[11px]"
                    style={{ color: "#f87171" }}
                  >
                    {conceptCount} concept{conceptCount > 1 ? "s" : ""}
                  </span>
                )}
                {reviewCount > 0 && (
                  <span
                    className="pill text-[11px]"
                    style={{ color: "var(--accent-text)" }}
                  >
                    {reviewCount} awaiting approval
                  </span>
                )}
                {scheduledCount > 0 && (
                  <span
                    className="pill text-[11px]"
                    style={{ color: "var(--c-ok)" }}
                  >
                    {scheduledCount} scheduled/live
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {editable && !addingOnDay && (
              <button
                type="button"
                onClick={() => onStartAdd(selectedDay)}
                className="ds-btn ds-btn-primary text-xs px-3.5 py-2"
              >
                <Plus size={15} /> Add Post on This Date
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="ds-btn !p-2"
              aria-label="Close date details"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Inline Add New Post Form */}
          {addingOnDay && (
            <form
              onSubmit={onCreatePost}
              className="rounded-2xl border p-5 space-y-4 shadow-sm"
              style={{
                background: "var(--well)",
                borderColor: "var(--accent)",
              }}
            >
              <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center gap-2">
                  <Sparkles size={15} style={{ color: "var(--accent)" }} />
                  <span className="text-sm font-semibold">
                    Create New Post for {fullDateLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAddingOnDay(false)}
                  className="ds-btn !p-1.5"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-3.5">
                <label className="block space-y-1.5 md:col-span-2">
                  <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                    Post Title / Topic *
                  </span>
                  <input
                    required
                    className="ds-input text-sm"
                    placeholder="e.g. Behind the Blend: How We Craft Our Matcha"
                    value={newDayPost.title}
                    onChange={(e) =>
                      setNewDayPost({ ...newDayPost, title: e.target.value })
                    }
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                    Platform
                  </span>
                  <select
                    className="ds-input text-xs"
                    value={newDayPost.platform}
                    onChange={(e) =>
                      setNewDayPost({ ...newDayPost, platform: e.target.value })
                    }
                  >
                    {allowedPlatforms.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                    Date & Time *
                  </span>
                  <input
                    type="datetime-local"
                    required
                    className="ds-input text-xs"
                    value={newDayPost.scheduledAt}
                    onChange={(e) =>
                      setNewDayPost({
                        ...newDayPost,
                        scheduledAt: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="block space-y-1.5 md:col-span-2">
                  <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                    Concept Brief or Full Caption *
                  </span>
                  <textarea
                    rows={3}
                    required
                    className="ds-input text-xs leading-relaxed"
                    placeholder="Describe the idea or write the full caption..."
                    value={newDayPost.masterCaption}
                    onChange={(e) =>
                      setNewDayPost({
                        ...newDayPost,
                        masterCaption: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                    Hashtags (Optional)
                  </span>
                  <input
                    className="ds-input text-xs"
                    placeholder="#TeaLovers #CraftTea"
                    value={newDayPost.hashtags}
                    onChange={(e) =>
                      setNewDayPost({ ...newDayPost, hashtags: e.target.value })
                    }
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                    Call to Action (Optional)
                  </span>
                  <input
                    className="ds-input text-xs"
                    placeholder="Visit us today or order online!"
                    value={newDayPost.cta}
                    onChange={(e) =>
                      setNewDayPost({ ...newDayPost, cta: e.target.value })
                    }
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newDayPost.asConcept}
                    onChange={(e) =>
                      setNewDayPost({
                        ...newDayPost,
                        asConcept: e.target.checked,
                      })
                    }
                  />
                  <span>
                    Save as <strong>Red Concept</strong> (let AI generate full copy + visual)
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAddingOnDay(false)}
                    className="ds-btn text-xs py-1.5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="ds-btn ds-btn-primary text-xs py-1.5 px-4"
                  >
                    {savingEdit ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Save size={14} />
                    )}
                    Save to Date
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Empty State */}
          {posts.length === 0 && !addingOnDay ? (
            <div
              className="rounded-2xl border border-dashed py-14 px-6 text-center space-y-3"
              style={{ borderColor: "var(--border-strong)" }}
            >
              <span
                className="ds-well inline-flex h-12 w-12 items-center justify-center rounded-2xl mx-auto"
                style={{ color: "var(--muted)" }}
              >
                <CalendarDays size={22} />
              </span>
              <p className="text-base font-medium">No posts planned for {fullDateLabel}</p>
              <p className="text-xs max-w-md mx-auto" style={{ color: "var(--muted)" }}>
                Click &ldquo;Add Post on This Date&rdquo; to schedule a manual post or concept, or build an entire monthly calendar with AI.
              </p>
              {editable && (
                <button
                  type="button"
                  onClick={() => onStartAdd(selectedDay)}
                  className="ds-btn ds-btn-primary text-xs mx-auto mt-2"
                >
                  <Plus size={14} /> Add Post on This Date
                </button>
              )}
            </div>
          ) : (
            /* Spacious Styled Post Cards */
            <div className="space-y-4">
              {posts.map((p) => {
                const st = STATUS_STYLE[p.status] || STATUS_STYLE.DRAFT;
                const isEditing = editingPostId === p.id;
                const isBusy = busyPostId === p.id;
                const isVideo =
                  p.mediaUrl && p.mediaUrl.toLowerCase().endsWith(".mp4");
                const hashtagList = (p.hashtags || "")
                  .split(/\s+/)
                  .filter(Boolean);

                if (isEditing && editForm) {
                  return (
                    <form
                      key={p.id}
                      onSubmit={(e) => onSaveEdit(e, p.id)}
                      className="rounded-2xl border p-5 space-y-4"
                      style={{
                        background: "var(--well)",
                        borderColor: "var(--accent)",
                      }}
                    >
                      <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--border)" }}>
                        <span className="text-sm font-semibold">
                          Editing Post #{p.id}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPostId(null);
                            setEditForm(null);
                          }}
                          className="ds-btn !p-1.5"
                        >
                          <X size={14} />
                        </button>
                      </div>

                      <div className="grid md:grid-cols-2 gap-3.5">
                        <label className="block space-y-1.5 md:col-span-2">
                          <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                            Title
                          </span>
                          <input
                            required
                            className="ds-input text-sm"
                            value={editForm.title}
                            onChange={(e) =>
                              setEditForm({ ...editForm, title: e.target.value })
                            }
                          />
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                            Platform
                          </span>
                          <select
                            className="ds-input text-xs"
                            value={editForm.platform}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                platform: e.target.value,
                              })
                            }
                          >
                            {allowedPlatforms.map((pl) => (
                              <option key={pl} value={pl}>
                                {pl}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                            Scheduled Date & Time
                          </span>
                          <input
                            type="datetime-local"
                            required
                            className="ds-input text-xs"
                            value={editForm.scheduledAt}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                scheduledAt: e.target.value,
                              })
                            }
                          />
                        </label>

                        <label className="block space-y-1.5 md:col-span-2">
                          <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                            Caption
                          </span>
                          <textarea
                            rows={5}
                            required
                            className="ds-input text-xs leading-relaxed"
                            value={editForm.masterCaption}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                masterCaption: e.target.value,
                              })
                            }
                          />
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                            Hashtags
                          </span>
                          <input
                            className="ds-input text-xs"
                            value={editForm.hashtags}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                hashtags: e.target.value,
                              })
                            }
                            placeholder="#hashtags"
                          />
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                            Call to Action
                          </span>
                          <input
                            className="ds-input text-xs"
                            value={editForm.cta}
                            onChange={(e) =>
                              setEditForm({ ...editForm, cta: e.target.value })
                            }
                            placeholder="Call to action"
                          />
                        </label>
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPostId(null);
                            setEditForm(null);
                          }}
                          className="ds-btn text-xs py-1.5"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={savingEdit}
                          className="ds-btn ds-btn-primary text-xs py-1.5 px-4"
                        >
                          {savingEdit ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Save size={14} />
                          )}
                          Save Changes
                        </button>
                      </div>
                    </form>
                  );
                }

                return (
                  <div
                    key={p.id}
                    className="rounded-2xl border overflow-hidden transition-all"
                    style={{
                      background: "var(--well)",
                      borderColor: "var(--border)",
                    }}
                  >
                    {/* Card Top Metadata Strip */}
                    <div
                      className="px-5 py-3 border-b flex flex-wrap items-center justify-between gap-2"
                      style={{
                        borderColor: "var(--border)",
                        background: "color-mix(in srgb, var(--surface) 60%, var(--well))",
                      }}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5"
                          style={{ background: st.bg, color: st.text }}
                        >
                          {st.label}
                        </span>

                        <span
                          className="inline-flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded-md"
                          style={{
                            background: "var(--surface)",
                            color: "var(--muted)",
                          }}
                        >
                          <Clock size={12} />
                          {p._calendarDate.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>

                        {p.platforms?.map((pl) => (
                          <span
                            key={pl.platform}
                            className="pill text-[10px] font-semibold tracking-wide"
                          >
                            {pl.platform}
                          </span>
                        ))}
                      </div>

                      <span
                        className="text-xs font-mono"
                        style={{ color: "var(--muted)" }}
                      >
                        POST #{p.id}
                      </span>
                    </div>

                    {/* Card Main Content Split: Media + Copy */}
                    <div className="p-5 grid md:grid-cols-[210px_1fr] gap-5 items-start">
                      {/* Left: Rich Media Preview */}
                      <div
                        onClick={() => p.status !== "DRAFT" && onOpenReview(p)}
                        className={`relative aspect-square rounded-xl overflow-hidden border flex items-center justify-center group ${
                          p.status !== "DRAFT" ? "cursor-pointer" : ""
                        }`}
                        style={{
                          background: "var(--surface)",
                          borderColor: "var(--border)",
                        }}
                      >
                        {p.mediaUrl ? (
                          <>
                            {isVideo ? (
                              <video
                                src={p.mediaUrl}
                                className="w-full h-full object-cover"
                                muted
                              />
                            ) : (
                              <img
                                src={p.mediaUrl}
                                alt={p.title}
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                              />
                            )}
                            <div className="absolute bottom-2 right-2 px-2 py-1 rounded-lg text-[10px] font-medium bg-black/70 text-white flex items-center gap-1 backdrop-blur-xs">
                              {isVideo ? <Film size={11} /> : <ImageIcon size={11} />}
                              <span>{isVideo ? "Video" : "Preview"}</span>
                            </div>
                          </>
                        ) : (
                          <div className="p-4 text-center space-y-1.5">
                            <Sparkles
                              size={20}
                              className="mx-auto"
                              style={{ color: "var(--muted)" }}
                            />
                            <p
                              className="text-[11px] leading-snug"
                              style={{ color: "var(--muted)" }}
                            >
                              {p.status === "DRAFT"
                                ? "Visual will be generated when queued"
                                : "No media attached yet"}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Right: Title, Full Caption, CTA & Hashtag Chips */}
                      <div className="min-w-0 space-y-3">
                        <h3 className="text-lg font-semibold leading-snug">
                          {p.title}
                        </h3>

                        <div
                          className="text-sm whitespace-pre-wrap leading-relaxed max-h-44 overflow-y-auto pr-1"
                          style={{ color: "var(--muted)" }}
                        >
                          {p.masterCaption || p.body || "No caption written yet."}
                        </div>

                        {p.cta && (
                          <div
                            className="rounded-xl px-3 py-2 text-xs flex items-start gap-2 border"
                            style={{
                              background: "var(--surface)",
                              borderColor: "var(--border)",
                            }}
                          >
                            <Megaphone
                              size={14}
                              className="shrink-0 mt-0.5"
                              style={{ color: "var(--accent-text)" }}
                            />
                            <div>
                              <span
                                className="font-semibold mr-1.5"
                                style={{ color: "var(--text)" }}
                              >
                                CTA:
                              </span>
                              <span style={{ color: "var(--muted)" }}>
                                {p.cta}
                              </span>
                            </div>
                          </div>
                        )}

                        {hashtagList.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {hashtagList.map((tag, idx) => (
                              <span
                                key={`${tag}-${idx}`}
                                className="text-[11px] px-2 py-0.5 rounded-md font-medium"
                                style={{
                                  background:
                                    "color-mix(in srgb, var(--accent) 12%, var(--surface))",
                                  color: "var(--accent-text)",
                                }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Footer Action Bar */}
                    <div
                      className="px-5 py-3 border-t flex flex-wrap items-center justify-between gap-3"
                      style={{
                        borderColor: "var(--border)",
                        background: "color-mix(in srgb, var(--surface) 45%, var(--well))",
                      }}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {editable && p.status === "DRAFT" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onQueueSingle(p.id, false)}
                            className="ds-btn ds-btn-primary text-xs py-1.5 px-3"
                          >
                            {isBusy ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Wand2 size={14} />
                            )}
                            Generate Now
                          </button>
                        )}

                        {p.status !== "DRAFT" && (
                          <button
                            type="button"
                            onClick={() => onOpenReview(p)}
                            className="ds-btn ds-btn-primary text-xs py-1.5 px-3.5"
                          >
                            <Eye size={14} /> Review & Publish
                          </button>
                        )}

                        {editable && p.status !== "DRAFT" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onQueueSingle(p.id, true)}
                            className="ds-btn text-xs py-1.5 px-3"
                          >
                            {isBusy ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <RefreshCw size={14} />
                            )}
                            Remake
                          </button>
                        )}

                        <Link
                          href={`/w/${workspaceId}/studio?postId=${p.id}`}
                          className="ds-btn text-xs py-1.5 px-3"
                        >
                          <Sliders size={14} /> Open in Studio
                        </Link>
                      </div>

                      {editable && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onStartEdit(p)}
                            className="ds-btn text-xs py-1.5 px-3"
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onDeletePost(p.id)}
                            className="ds-btn text-xs py-1.5 px-2.5"
                            style={{ color: "var(--c-err)" }}
                            title="Delete post"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
