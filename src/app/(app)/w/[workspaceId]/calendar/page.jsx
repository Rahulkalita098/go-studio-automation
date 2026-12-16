"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  List,
  Columns,
  Plus,
  Sparkles,
  Loader2,
  Play,
  CalendarCheck2,
  Bot,
} from "lucide-react";
import { errorMessage } from "@/lib/api";
import { useWorkspace } from "@/context/WorkspaceContext";
import { canEditContent, canManageWorkspace } from "@/lib/permissions";
import {
  getPosts,
  createPost,
  updatePost,
  deletePost,
} from "@/lib/contentApi";
import {
  getQuotaUsage,
  enqueueAllConceptPosts,
  enqueuePostGeneration,
  listGenerationJobs,
  listSocialConnections,
  autoScheduleUnscheduled,
} from "@/lib/automationApi";
import AiCalendarBuilderModal from "@/components/calendar/AiCalendarBuilderModal";
import CalendarDayModal from "@/components/calendar/CalendarDayModal";
import PostReviewLightbox from "@/components/review/PostReviewLightbox";

const STATUS_STYLE = {
  DRAFT: { label: "Concept (Not Generated)", bg: "#dc2626", text: "#ffffff" },
  PENDING_APPROVAL: {
    label: "Generated (Needs Approval)",
    bg: "#f87171",
    text: "#111827",
  },
  APPROVED: { label: "Approved / Scheduled", bg: "#f97316", text: "#ffffff" },
  SCHEDULED: { label: "Approved / Scheduled", bg: "#f97316", text: "#ffffff" },
  PUBLISHING: { label: "Publishing...", bg: "#f97316", text: "#ffffff" },
  PUBLISHED: { label: "Published", bg: "#16a34a", text: "#ffffff" },
  FAILED: { label: "Failed", bg: "#111827", text: "#ffffff" },
  CANCELLED: { label: "Cancelled", bg: "#6b7280", text: "#ffffff" },
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function toLocalInput(dateObj) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(
    dateObj.getDate(),
  )}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
}

function resolvePostDate(post) {
  if (post.scheduledAt) {
    const d = new Date(post.scheduledAt);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const text = post.masterCaption || post.body || "";
  const match = text.match(/(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})/);
  if (match) {
    const d = new Date(`${match[1]}T${match[2]}:00`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
}

export default function ContentCalendarPage() {
  const { workspaceId } = useParams();
  const wid = Number(workspaceId);
  const { workspaces } = useWorkspace();
  const workspace = workspaces.find((w) => w.id === wid);
  const role = workspace?.role || "VIEWER";
  const editable = canEditContent(role);
  const approvable = canManageWorkspace(role);

  const [posts, setPosts] = useState([]);
  const [allowedPlatforms, setAllowedPlatforms] = useState(["FACEBOOK"]);
  const [quota, setQuota] = useState(null);
  const [connections, setConnections] = useState([]);
  const [queueJobs, setQueueJobs] = useState([]);
  const [queuingMonth, setQueuingMonth] = useState(false);
  const [autoPlacing, setAutoPlacing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("MONTH");
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [platformFilter, setPlatformFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [toast, setToast] = useState(null);

  const [builderOpen, setBuilderOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [editingPostId, setEditingPostId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [addingOnDay, setAddingOnDay] = useState(false);
  const [newDayPost, setNewDayPost] = useState({
    title: "",
    masterCaption: "",
    hashtags: "",
    cta: "",
    platform: "FACEBOOK",
    scheduledAt: "",
    asConcept: true,
  });
  const [reviewPost, setReviewPost] = useState(null);
  const [busyPostId, setBusyPostId] = useState(null);

  const notify = (msg, type = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadCalendar = useCallback(async () => {
    if (!wid) return;
    setLoading(true);
    try {
      const [data, quotaRes, jobs, conns] = await Promise.all([
        getPosts(wid, { status: statusFilter, platform: platformFilter }),
        getQuotaUsage(wid).catch(() => null),
        listGenerationJobs(wid).catch(() => []),
        listSocialConnections(wid).catch(() => []),
      ]);
      setPosts(Array.isArray(data) ? data : []);
      if (quotaRes) {
        setQuota(quotaRes);
        if (quotaRes.allowedPlatforms?.length) {
          setAllowedPlatforms(quotaRes.allowedPlatforms);
        }
      }
      setQueueJobs(Array.isArray(jobs) ? jobs : []);
      setConnections(Array.isArray(conns) ? conns : []);
    } catch (err) {
      notify(errorMessage(err) || "Could not load calendar.", "err");
    } finally {
      setLoading(false);
    }
  }, [wid, statusFilter, platformFilter]);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar]);

  const activeQueueCount = useMemo(
    () =>
      queueJobs.filter((j) => j.status === "QUEUED" || j.status === "PROCESSING")
        .length,
    [queueJobs],
  );

  useEffect(() => {
    if (activeQueueCount === 0) return;
    const t = setInterval(() => {
      loadCalendar();
    }, 6000);
    return () => clearInterval(t);
  }, [activeQueueCount, loadCalendar]);

  const enrichedPosts = useMemo(
    () =>
      posts.map((p) => ({
        ...p,
        _calendarDate: resolvePostDate(p),
      })),
    [posts],
  );

  const scheduledPosts = useMemo(
    () => enrichedPosts.filter((p) => Boolean(p._calendarDate)),
    [enrichedPosts],
  );

  const unscheduledDrafts = useMemo(
    () => enrichedPosts.filter((p) => !p._calendarDate),
    [enrichedPosts],
  );

  const currentYear = cursorDate.getFullYear();
  const currentMonth = cursorDate.getMonth() + 1;

  const currentMonthDraftCount = useMemo(
    () =>
      scheduledPosts.filter(
        (p) =>
          p.status === "DRAFT" &&
          p._calendarDate.getFullYear() === currentYear &&
          p._calendarDate.getMonth() + 1 === currentMonth,
      ).length,
    [scheduledPosts, currentYear, currentMonth],
  );

  const monthDays = useMemo(() => {
    const first = new Date(currentYear, cursorDate.getMonth(), 1);
    const start = new Date(first);
    start.setDate(first.getDate() - first.getDay());
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      cells.push(d);
    }
    return cells;
  }, [cursorDate, currentYear]);

  const weekDays = useMemo(() => {
    const start = startOfDay(cursorDate);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [cursorDate]);

  const stepPeriod = (dir) => {
    const next = new Date(cursorDate);
    if (view === "WEEK") next.setDate(next.getDate() + dir * 7);
    else next.setMonth(next.getMonth() + dir);
    setCursorDate(next);
  };

  const currentMonthLabel = cursorDate.toLocaleDateString([], {
    month: "long",
    year: "numeric",
  });

  const periodLabel =
    view === "WEEK"
      ? `${weekDays[0].toLocaleDateString([], { month: "short", day: "numeric" })} – ${weekDays[6].toLocaleDateString(
          [],
          { month: "short", day: "numeric", year: "numeric" },
        )}`
      : currentMonthLabel;

  const selectedDayPosts = useMemo(() => {
    if (!selectedDay) return [];
    return scheduledPosts
      .filter((p) => isSameDay(p._calendarDate, selectedDay))
      .sort((a, b) => a._calendarDate - b._calendarDate);
  }, [selectedDay, scheduledPosts]);

  async function handleQueueMonth() {
    setQueuingMonth(true);
    try {
      const res = await enqueueAllConceptPosts(wid, {
        year: currentYear,
        month: currentMonth,
      });
      notify(
        `Queued ${res.queued} concept(s) for ${currentMonthLabel}.${
          res.skipped ? ` (${res.skipped} skipped: ${res.note})` : ""
        }`,
      );
      await loadCalendar();
    } catch (err) {
      notify(errorMessage(err) || "Could not queue month.", "err");
    } finally {
      setQueuingMonth(false);
    }
  }

  async function handleAutoPlaceUnscheduled() {
    setAutoPlacing(true);
    try {
      const res = await autoScheduleUnscheduled(wid, {
        year: currentYear,
        month: currentMonth,
      });
      notify(
        `Placed ${res.scheduledCount} post(s) directly onto ${currentMonthLabel} dates!`,
      );
      await loadCalendar();
    } catch (err) {
      notify(errorMessage(err) || "Failed to place unscheduled posts.", "err");
    } finally {
      setAutoPlacing(false);
    }
  }

  function openDayModal(dayDate) {
    setSelectedDay(dayDate);
    setAddingOnDay(false);
    setEditingPostId(null);
    setEditForm(null);
  }

  function startAddOnDay(dayDate) {
    const slot = new Date(dayDate);
    slot.setHours(11, 0, 0, 0);
    setSelectedDay(dayDate);
    setEditingPostId(null);
    setAddingOnDay(true);
    setNewDayPost({
      title: "",
      masterCaption: "",
      hashtags: "",
      cta: "",
      platform: allowedPlatforms[0] || "FACEBOOK",
      scheduledAt: toLocalInput(slot),
      asConcept: true,
    });
  }

  function startEditPost(post) {
    setAddingOnDay(false);
    setEditingPostId(post.id);
    setEditForm({
      title: post.title || "",
      masterCaption: post.masterCaption || post.body || "",
      hashtags: post.hashtags || "",
      cta: post.cta || "",
      platform: post.platforms?.[0]?.platform || allowedPlatforms[0] || "FACEBOOK",
      status: post.status || "DRAFT",
      scheduledAt: toLocalInput(post._calendarDate || selectedDay || new Date()),
    });
  }

  async function handleSaveEdit(e, postId) {
    e.preventDefault();
    if (!editForm?.title?.trim()) return;
    setSavingEdit(true);
    try {
      await updatePost(wid, postId, {
        title: editForm.title.trim(),
        masterCaption: editForm.masterCaption.trim(),
        hashtags: editForm.hashtags.trim(),
        cta: editForm.cta.trim(),
        status: editForm.status,
        scheduledAt: new Date(editForm.scheduledAt).toISOString(),
        platforms: [{ platform: editForm.platform, customCaption: "" }],
      });
      notify("Post updated on calendar.");
      setEditingPostId(null);
      setEditForm(null);
      await loadCalendar();
    } catch (err) {
      notify(errorMessage(err) || "Failed to update post.", "err");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleCreateOnDay(e) {
    e.preventDefault();
    if (!newDayPost.title.trim() || !newDayPost.masterCaption.trim()) {
      notify("Title and caption/concept notes are required.", "err");
      return;
    }
    setSavingEdit(true);
    try {
      await createPost(wid, {
        title: newDayPost.title.trim(),
        masterCaption: newDayPost.masterCaption.trim(),
        hashtags: newDayPost.hashtags.trim(),
        cta: newDayPost.cta.trim(),
        scheduledAt: new Date(newDayPost.scheduledAt).toISOString(),
        status: newDayPost.asConcept
          ? "DRAFT"
          : approvable
            ? "SCHEDULED"
            : "PENDING_APPROVAL",
        platforms: [{ platform: newDayPost.platform, customCaption: "" }],
      });
      notify(
        newDayPost.asConcept
          ? "Concept added to date — ready to generate!"
          : "Post added to date!",
      );
      setAddingOnDay(false);
      await loadCalendar();
    } catch (err) {
      notify(errorMessage(err) || "Could not create post.", "err");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleQueueSingle(postId, isRemake) {
    setBusyPostId(postId);
    try {
      await enqueuePostGeneration(wid, postId, { isRemake });
      notify(isRemake ? "Remake queued!" : "Generation queued!");
      await loadCalendar();
    } catch (err) {
      notify(errorMessage(err) || "Could not queue post.", "err");
    } finally {
      setBusyPostId(null);
    }
  }

  async function handleDeletePost(postId) {
    if (!window.confirm("Remove this post from the calendar?")) return;
    setBusyPostId(postId);
    try {
      await deletePost(wid, postId);
      notify("Post removed from calendar.");
      await loadCalendar();
    } catch (err) {
      notify(errorMessage(err) || "Could not delete post.", "err");
    } finally {
      setBusyPostId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium">Content Calendar</h1>
          <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
            Click any date to inspect, edit, generate, remake, or add posts. Queue the whole month in one click.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {editable && currentMonthDraftCount > 0 && (
            <button
              type="button"
              onClick={handleQueueMonth}
              disabled={queuingMonth}
              className="ds-btn ds-btn-primary text-xs"
            >
              {queuingMonth ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Play size={15} />
              )}
              Queue {currentMonthLabel} ({currentMonthDraftCount})
            </button>
          )}

          {editable && (
            <button
              type="button"
              onClick={() => setBuilderOpen(true)}
              className="ds-btn text-xs"
            >
              <Sparkles size={15} style={{ color: "var(--accent)" }} />
              Build Month Plan
            </button>
          )}

          <Link href={`/w/${wid}/studio/ai`} className="ds-btn text-xs">
            <Bot size={15} /> AI Versions & Ideas
          </Link>

          {editable && (
            <button
              type="button"
              onClick={() => startAddOnDay(new Date())}
              className="ds-btn text-xs"
            >
              <Plus size={15} /> Quick Post
            </button>
          )}
        </div>
      </div>

      {/* Compact Banner for any Legacy Undated Posts */}
      {unscheduledDrafts.length > 0 && (
        <div
          className="ds-panel p-4 flex flex-wrap items-center justify-between gap-3 border"
          style={{
            borderColor: "color-mix(in srgb, var(--accent) 45%, var(--border))",
            background: "color-mix(in srgb, var(--accent) 7%, var(--surface))",
          }}
        >
          <div className="space-y-0.5">
            <p className="text-sm font-medium">
              {unscheduledDrafts.length} post{unscheduledDrafts.length > 1 ? "s" : ""} currently have no calendar date
            </p>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              Place them onto {currentMonthLabel} dates automatically so every post is visible inside the calendar.
            </p>
          </div>
          {editable && (
            <button
              type="button"
              onClick={handleAutoPlaceUnscheduled}
              disabled={autoPlacing}
              className="ds-btn ds-btn-primary text-xs shrink-0"
            >
              {autoPlacing ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <CalendarCheck2 size={14} />
              )}
              Place {unscheduledDrafts.length} Posts on {currentMonthLabel}
            </button>
          )}
        </div>
      )}

      {/* 5-Color Legend + Live Queue Status */}
      <div className="ds-panel p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {[
            { bg: "#dc2626", text: "Concept (Not Generated)" },
            { bg: "#f87171", text: "Generated (Needs Approval)" },
            { bg: "#f97316", text: "Approved / Scheduled" },
            { bg: "#16a34a", text: "Published" },
            { bg: "#111827", text: "Failed" },
          ].map((item) => (
            <span key={item.text} className="inline-flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-full inline-block border border-white/20"
                style={{ background: item.bg }}
              />
              <span style={{ color: "var(--muted)" }}>{item.text}</span>
            </span>
          ))}
        </div>

        {activeQueueCount > 0 && (
          <span
            className="inline-flex items-center gap-1.5 font-medium"
            style={{ color: "var(--accent-text)" }}
          >
            <Loader2 size={14} className="animate-spin" />
            Queue Worker Running ({activeQueueCount} job{activeQueueCount > 1 ? "s" : ""})
          </span>
        )}
      </div>

      {toast && (
        <div
          role="status"
          className="ds-sm px-4 py-3 text-sm font-medium"
          style={{
            color: toast.type === "err" ? "var(--c-err)" : "var(--c-ok)",
          }}
        >
          {toast.msg}
        </div>
      )}

      {/* Calendar Controls */}
      <div className="ds-panel p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => stepPeriod(-1)} className="ds-btn !p-2">
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => setCursorDate(new Date())}
            className="ds-btn !py-1.5 !px-3 text-xs"
          >
            Today
          </button>
          <button type="button" onClick={() => stepPeriod(1)} className="ds-btn !p-2">
            <ChevronRight size={16} />
          </button>
          <span className="font-medium text-base pl-2">{periodLabel}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            className="ds-input !w-auto"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
          >
            <option value="ALL">All Allowed Platforms</option>
            {allowedPlatforms.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            className="ds-input !w-auto"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Red · Concept</option>
            <option value="PENDING_APPROVAL">Light Red · Generated</option>
            <option value="SCHEDULED">Orange · Approved</option>
            <option value="PUBLISHED">Green · Published</option>
            <option value="FAILED">Black · Failed</option>
          </select>

          <div className="flex gap-1 ds-well p-1">
            {[
              { id: "MONTH", label: "Month", icon: CalendarIcon },
              { id: "WEEK", label: "Week", icon: Columns },
              { id: "LIST", label: "List", icon: List },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`ds-btn !py-1 !px-2.5 text-xs border-0 ${view === id ? "ds-btn-primary" : ""}`}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Calendar Canvas */}
      {loading ? (
        <div className="py-12 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : view === "MONTH" ? (
        <div className="ds-panel overflow-hidden">
          <div
            className="grid grid-cols-7 border-b"
            style={{ borderColor: "var(--border)", background: "var(--well)" }}
          >
            {WEEKDAYS.map((d) => (
              <div
                key={d}
                className="py-2.5 px-3 text-xs font-medium"
                style={{ color: "var(--muted)" }}
              >
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {monthDays.map((dayDate, idx) => {
              const inMonth = dayDate.getMonth() === cursorDate.getMonth();
              const isToday = isSameDay(dayDate, new Date());
              const dayPosts = scheduledPosts.filter((p) =>
                isSameDay(p._calendarDate, dayDate),
              );

              return (
                <div
                  key={idx}
                  onClick={() => openDayModal(dayDate)}
                  className="min-h-[126px] p-2 border-b border-r flex flex-col gap-1.5 group cursor-pointer hover:bg-white/[0.03] transition-colors"
                  style={{
                    borderColor: "var(--border)",
                    opacity: inMonth ? 1 : 0.45,
                    background: isToday
                      ? "color-mix(in srgb, var(--accent) 7%, var(--surface))"
                      : "transparent",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${
                        isToday ? "ds-btn-primary" : ""
                      }`}
                    >
                      {dayDate.getDate()}
                    </span>
                    <div className="flex items-center gap-1">
                      {dayPosts.length > 0 && (
                        <span
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                          style={{
                            background: "var(--well)",
                            color: "var(--muted)",
                          }}
                        >
                          {dayPosts.length}
                        </span>
                      )}
                      {editable && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            startAddOnDay(dayDate);
                          }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-xs px-1.5 py-0.5 rounded hover:bg-black/20"
                          title="Add post on this date"
                        >
                          +
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1 overflow-y-auto max-h-24">
                    {dayPosts.slice(0, 3).map((p) => {
                      const st = STATUS_STYLE[p.status] || STATUS_STYLE.DRAFT;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openDayModal(dayDate);
                          }}
                          className="w-full text-left px-2 py-1 rounded-md text-[11px] font-medium truncate block hover:brightness-110 transition"
                          style={{ background: st.bg, color: st.text }}
                          title={`${p.title} (${st.label})`}
                        >
                          {p._calendarDate.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          {p.title}
                        </button>
                      );
                    })}
                    {dayPosts.length > 3 && (
                      <div
                        className="text-[10px] font-medium pl-1"
                        style={{ color: "var(--accent-text)" }}
                      >
                        +{dayPosts.length - 3} more — click date
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : view === "WEEK" ? (
        <div className="grid md:grid-cols-7 gap-3">
          {weekDays.map((dayDate) => {
            const isToday = isSameDay(dayDate, new Date());
            const dayPosts = scheduledPosts.filter((p) =>
              isSameDay(p._calendarDate, dayDate),
            );
            return (
              <div
                key={dayDate.toISOString()}
                onClick={() => openDayModal(dayDate)}
                className="ds-panel p-3 min-h-[280px] flex flex-col gap-2.5 cursor-pointer"
                style={{
                  borderColor: isToday ? "var(--accent)" : "var(--border)",
                }}
              >
                <div
                  className="flex items-center justify-between border-b pb-2"
                  style={{ borderColor: "var(--border)" }}
                >
                  <div>
                    <div className="text-xs" style={{ color: "var(--muted)" }}>
                      {WEEKDAYS[dayDate.getDay()]}
                    </div>
                    <div className="text-base font-semibold">
                      {dayDate.getDate()}
                    </div>
                  </div>
                  {editable && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        startAddOnDay(dayDate);
                      }}
                      className="ds-btn !p-1.5"
                    >
                      <Plus size={14} />
                    </button>
                  )}
                </div>

                {dayPosts.map((p) => {
                  const st = STATUS_STYLE[p.status] || STATUS_STYLE.DRAFT;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDayModal(dayDate);
                      }}
                      className="p-2.5 rounded-lg text-left space-y-1"
                      style={{ background: st.bg, color: st.text }}
                    >
                      <div className="text-[10px] opacity-90">{st.label}</div>
                      <div className="text-xs font-medium line-clamp-2">
                        {p.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="ds-panel p-6">
          <h2 className="text-base font-medium mb-4">
            Scheduled & Planned Timeline ({scheduledPosts.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="ds-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Post</th>
                  <th>Platform</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {[...scheduledPosts]
                  .sort((a, b) => a._calendarDate - b._calendarDate)
                  .map((p) => {
                    const st = STATUS_STYLE[p.status] || STATUS_STYLE.DRAFT;
                    return (
                      <tr key={p.id}>
                        <td
                          className="text-xs whitespace-nowrap"
                          style={{ color: "var(--muted)" }}
                        >
                          {p._calendarDate.toLocaleString()}
                        </td>
                        <td className="font-medium">{p.title}</td>
                        <td className="text-xs">
                          {p.platforms?.map((pl) => pl.platform).join(", ") || "—"}
                        </td>
                        <td>
                          <span
                            className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                            style={{ background: st.bg, color: st.text }}
                          >
                            {st.label}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => openDayModal(p._calendarDate)}
                            className="ds-btn !py-1 !px-2.5 text-xs"
                          >
                            Open Date
                          </button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Wide, Stylish Date Inspector Modal */}
      <CalendarDayModal
        open={Boolean(selectedDay)}
        selectedDay={selectedDay}
        posts={selectedDayPosts}
        workspaceId={wid}
        allowedPlatforms={allowedPlatforms}
        editable={editable}
        addingOnDay={addingOnDay}
        setAddingOnDay={setAddingOnDay}
        newDayPost={newDayPost}
        setNewDayPost={setNewDayPost}
        editingPostId={editingPostId}
        setEditingPostId={setEditingPostId}
        editForm={editForm}
        setEditForm={setEditForm}
        savingEdit={savingEdit}
        busyPostId={busyPostId}
        onClose={() => {
          setSelectedDay(null);
          setEditingPostId(null);
          setAddingOnDay(false);
        }}
        onStartAdd={startAddOnDay}
        onCreatePost={handleCreateOnDay}
        onStartEdit={startEditPost}
        onSaveEdit={handleSaveEdit}
        onQueueSingle={handleQueueSingle}
        onDeletePost={handleDeletePost}
        onOpenReview={(post) => setReviewPost(post)}
      />

      {/* AI Month Plan Builder Modal */}
      <AiCalendarBuilderModal
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        workspaceId={wid}
        year={currentYear}
        month={currentMonth}
        monthLabel={currentMonthLabel}
        allowedPlatforms={allowedPlatforms}
        onCalendarBuilt={async () => {
          notify(`AI calendar built for ${currentMonthLabel}! Click "Queue ${currentMonthLabel}" to generate all content.`);
          await loadCalendar();
        }}
      />

      {/* Full Media Review, Remake & Multi-Channel Publish Lightbox */}
      <PostReviewLightbox
        open={Boolean(reviewPost)}
        post={reviewPost}
        workspaceId={wid}
        connections={connections}
        maxRemakes={quota?.remakeLimitPerPost ?? 2}
        onClose={() => setReviewPost(null)}
        onUpdated={async (msg) => {
          notify(msg);
          await loadCalendar();
        }}
      />
    </div>
  );
}
