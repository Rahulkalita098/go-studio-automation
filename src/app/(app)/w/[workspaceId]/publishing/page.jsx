"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  RefreshCw,
  Send,
  CalendarClock,
  Sparkles,
  Loader2,
  Sliders,
  X,
  ExternalLink,
  Film,
  Layers,
  Image as ImageIcon,
  FileText,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  getWorkspacePosts,
  approvePost,
  rejectPost,
  listSocialConnections,
  publishPostToChannels,
  enqueuePostGeneration,
  listGenerationJobs,
} from "@/lib/automationApi";
import { transitionPostStatus } from "@/lib/contentApi";
import { errorMessage } from "@/lib/api";

const STATUS_TABS = [
  "ALL",
  "PENDING_APPROVAL",
  "APPROVED",
  "SCHEDULED",
  "PUBLISHED",
];

const STATUS_COLOR = {
  DRAFT: "var(--c-err)",
  PENDING_APPROVAL: "var(--c-warn)",
  APPROVED: "var(--c-info)",
  SCHEDULED: "var(--accent-text)",
  PUBLISHED: "var(--c-ok)",
  REJECTED: "var(--c-err)",
};

function getPostSlides(post) {
  if (Array.isArray(post?.mediaUrls) && post.mediaUrls.length > 0) {
    return post.mediaUrls.filter(Boolean);
  }
  const single = post?.mediaUrl || post?.imageUrl || post?.thumbnailUrl;
  return single ? [single] : [];
}

function getFormatMeta(post, slides) {
  const hasVideo =
    post?.contentType === "VIDEO" ||
    slides.some((u) => u.toLowerCase().endsWith(".mp4"));
  if (hasVideo) {
    return { label: "VIDEO", icon: Film, color: "#a855f7" };
  }
  if (post?.contentType === "CAROUSEL" || slides.length > 1) {
    return {
      label: `CAROUSEL (${slides.length})`,
      icon: Layers,
      color: "var(--accent-text)",
    };
  }
  if (slides.length === 1) {
    return { label: "IMAGE", icon: ImageIcon, color: "var(--c-info)" };
  }
  return { label: "TEXT", icon: FileText, color: "var(--muted)" };
}

export default function PublishingQueuePage() {
  const { workspaceId } = useParams();
  const [posts, setPosts] = useState([]);
  const [connections, setConnections] = useState([]);
  const [queueJobs, setQueueJobs] = useState([]);
  const [tab, setTab] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Per-card carousel slide index map: { [postId]: number }
  const [cardSlides, setCardSlides] = useState({});

  // Publish modal state
  const [publishTarget, setPublishTarget] = useState(null);
  const [selectedConnIds, setSelectedConnIds] = useState([]);
  const [scheduledAt, setScheduledAt] = useState("");
  const [publishing, setPublishing] = useState(false);

  // Revise / Regenerate modal state
  const [reviseTarget, setReviseTarget] = useState(null);
  const [reviseFeedback, setReviseFeedback] = useState("");
  const [regenerateNow, setRegenerateNow] = useState(true);
  const [submittingRevise, setSubmittingRevise] = useState(false);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      setError("");
      try {
        const [postRes, connRes, jobsRes] = await Promise.all([
          getWorkspacePosts(workspaceId, tab === "ALL" ? null : tab),
          listSocialConnections(workspaceId),
          listGenerationJobs(workspaceId).catch(() => []),
        ]);
        setPosts(
          Array.isArray(postRes)
            ? postRes
            : postRes?.content || postRes?.items || [],
        );
        setConnections(Array.isArray(connRes) ? connRes : connRes?.items || []);
        setQueueJobs(Array.isArray(jobsRes) ? jobsRes : []);
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [workspaceId, tab],
  );

  useEffect(() => {
    if (workspaceId) loadData();
  }, [workspaceId, loadData]);

  const activeJobPostIds = useMemo(() => {
    const ids = new Set();
    for (const j of queueJobs) {
      if (j.status === "QUEUED" || j.status === "PROCESSING") {
        ids.add(j.postId);
      }
    }
    return ids;
  }, [queueJobs]);

  useEffect(() => {
    if (activeJobPostIds.size === 0) return;
    const timer = setInterval(() => {
      loadData({ silent: true });
    }, 5000);
    return () => clearInterval(timer);
  }, [activeJobPostIds.size, loadData]);

  function stepCardSlide(postId, total, delta) {
    setCardSlides((prev) => {
      const cur = prev[postId] ?? 0;
      const next = (cur + delta + total) % total;
      return { ...prev, [postId]: next };
    });
  }

  async function handleApprove(postId) {
    setError("");
    setNotice("");
    try {
      try {
        await approvePost(workspaceId, postId);
      } catch {
        await transitionPostStatus(workspaceId, postId, { action: "APPROVE" });
      }
      setNotice(`Post #${postId} approved and ready to publish.`);
      await loadData({ silent: true });
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  function openReviseModal(post) {
    setReviseTarget(post);
    setReviseFeedback("");
    setRegenerateNow(true);
    setError("");
  }

  async function handleReviseSubmit(e) {
    e.preventDefault();
    if (!reviseTarget || !reviseFeedback.trim()) return;

    const feedback = reviseFeedback.trim();
    setSubmittingRevise(true);
    setError("");
    setNotice("");

    try {
      try {
        await rejectPost(workspaceId, reviseTarget.id, feedback);
      } catch {
        // Continue to queue regeneration even if legacy reject route isn't present
      }

      if (regenerateNow) {
        await enqueuePostGeneration(workspaceId, reviseTarget.id, {
          isRemake: true,
          promptOverride: feedback,
        });
        setNotice(
          `Revision queued for Post #${reviseTarget.id}! AI is regenerating the caption & visual with your instructions.`,
        );
      } else {
        setNotice(`Feedback saved to brand memory for Post #${reviseTarget.id}.`);
      }

      setReviseTarget(null);
      setReviseFeedback("");
      await loadData({ silent: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmittingRevise(false);
    }
  }

  function openPublishModal(post) {
    setPublishTarget(post);
    setSelectedConnIds(connections.map((c) => c.id));
    setScheduledAt("");
  }

  function toggleConn(id) {
    setSelectedConnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handlePublishSubmit(e) {
    e.preventDefault();
    if (!publishTarget || selectedConnIds.length === 0) return;
    setPublishing(true);
    setError("");
    setNotice("");
    try {
      const isoSchedule = scheduledAt
        ? new Date(scheduledAt).toISOString()
        : null;
      await publishPostToChannels(workspaceId, publishTarget.id, {
        connectionIds: selectedConnIds,
        scheduledAt: isoSchedule,
      });
      setNotice(
        isoSchedule
          ? `Post #${publishTarget.id} scheduled across ${selectedConnIds.length} channel(s).`
          : `Post #${publishTarget.id} published across ${selectedConnIds.length} channel(s)!`,
      );
      setPublishTarget(null);
      await loadData({ silent: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="ds-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div
            className="inline-flex items-center gap-2 text-xs font-medium"
            style={{ color: "var(--accent-text)" }}
          >
            <CalendarClock className="h-3.5 w-3.5" />
            <span>Approval Queue &amp; Auto-Publisher</span>
          </div>
          <h1 className="text-2xl sm:text-3xl">Publishing Pipeline</h1>
          <p className="text-xs sm:text-sm" style={{ color: "var(--muted)" }}>
            Approve AI drafts, request instant revisions, polish visuals in Studio, and publish across connected channels.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/w/${workspaceId}/social-accounts`}
            className="ds-btn text-xs"
          >
            Connected Channels ({connections.length})
          </Link>
          <Link
            href={`/w/${workspaceId}/studio/ai`}
            className="ds-btn ds-btn-primary text-xs"
          >
            <Sparkles className="h-3.5 w-3.5" /> AI Calendar &amp; Ideas
          </Link>
        </div>
      </div>

      {/* Filter Tabs + Live Worker Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors"
              style={
                tab === t
                  ? { background: "var(--accent)", color: "var(--accent-ink)" }
                  : { background: "var(--well)", color: "var(--muted)" }
              }
            >
              {t.replace("_", " ")}
            </button>
          ))}
        </div>

        {activeJobPostIds.size > 0 && (
          <span
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full ds-well"
            style={{ color: "var(--accent-text)" }}
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Regenerating {activeJobPostIds.size} post{activeJobPostIds.size > 1 ? "s" : ""}...
          </span>
        )}
      </div>

      {notice && (
        <div
          className="ds-well p-3.5 text-xs flex items-center gap-2"
          style={{
            color: "var(--c-ok)",
            borderColor: "color-mix(in srgb, var(--c-ok) 35%, transparent)",
          }}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          className="ds-well p-3.5 text-xs"
          style={{
            color: "var(--c-err)",
            borderColor: "color-mix(in srgb, var(--c-err) 35%, transparent)",
          }}
        >
          {error}
        </div>
      )}

      {/* Posts Grid */}
      {loading ? (
        <div
          className="ds-panel p-12 flex items-center justify-center gap-2 text-sm"
          style={{ color: "var(--muted)" }}
        >
          <Loader2 className="h-4 w-4 animate-spin" /> Loading posts...
        </div>
      ) : posts.length === 0 ? (
        <div className="ds-panel p-12 text-center space-y-3">
          <p className="text-base font-medium">No posts in this queue yet</p>
          <p
            className="text-xs max-w-md mx-auto"
            style={{ color: "var(--muted)" }}
          >
            Build a monthly calendar or queue concepts from your Content Calendar to populate your approval pipeline.
          </p>
          <Link
            href={`/w/${workspaceId}/calendar`}
            className="ds-btn ds-btn-primary text-xs"
          >
            Open Content Calendar
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {posts.map((post) => {
            const slides = getPostSlides(post);
            const slideIdx = Math.min(
              cardSlides[post.id] ?? 0,
              Math.max(0, slides.length - 1),
            );
            const activeMediaUrl = slides[slideIdx] || "";
            const isCarousel = slides.length > 1;
            const isVideo =
              activeMediaUrl && activeMediaUrl.toLowerCase().endsWith(".mp4");
            const formatMeta = getFormatMeta(post, slides);
            const FormatIcon = formatMeta.icon;

            const statusColor = STATUS_COLOR[post.status] || "var(--muted)";
            const captionText =
              post.masterCaption ||
              post.caption ||
              post.content ||
              post.body ||
              "";
            const platformLabel =
              post.platform ||
              (post.platforms || []).map((pl) => pl.platform).join(", ");
            const isRegenerating = activeJobPostIds.has(post.id);

            return (
              <div
                key={post.id}
                className="ds-panel p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Top Meta Row: Post ID + Platform | Type Badge + Status Pill */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="text-xs font-mono"
                      style={{ color: "var(--muted)" }}
                    >
                      POST #{post.id}
                      {platformLabel ? ` · ${platformLabel}` : ""}
                    </span>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="pill inline-flex items-center gap-1 text-[10px] font-semibold"
                        style={{ color: formatMeta.color }}
                      >
                        <FormatIcon className="h-3 w-3" />
                        {formatMeta.label}
                      </span>

                      {isRegenerating && (
                        <span
                          className="pill inline-flex items-center gap-1 text-[11px]"
                          style={{ color: "var(--accent-text)" }}
                        >
                          <Loader2 className="h-3 w-3 animate-spin" />
                          Revising...
                        </span>
                      )}

                      <span className="pill" style={{ color: statusColor }}>
                        {post.status || "DRAFT"}
                      </span>
                    </div>
                  </div>

                  {/* Media Preview with Inline Carousel Slider */}
                  {activeMediaUrl && (
                    <div className="relative ds-well overflow-hidden rounded-xl aspect-video flex items-center justify-center bg-black/20">
                      {isVideo ? (
                        <video
                          key={activeMediaUrl}
                          src={activeMediaUrl}
                          controls
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <img
                          src={activeMediaUrl}
                          alt={`Post #${post.id} slide ${slideIdx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      )}

                      {isCarousel && (
                        <>
                          <button
                            type="button"
                            onClick={() => stepCardSlide(post.id, slides.length, -1)}
                            className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center transition"
                            aria-label="Previous slide"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => stepCardSlide(post.id, slides.length, 1)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center transition"
                            aria-label="Next slide"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-black/70 text-white backdrop-blur-xs">
                            {slideIdx + 1} / {slides.length}
                          </span>
                        </>
                      )}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    {post.title && (
                      <h3 className="text-lg font-medium">{post.title}</h3>
                    )}
                    <p
                      className="text-sm whitespace-pre-wrap line-clamp-4 leading-relaxed"
                      style={{
                        color: captionText ? "var(--text)" : "var(--muted)",
                      }}
                    >
                      {captionText || "No caption yet."}
                    </p>
                    {post.hashtags && (
                      <p
                        className="text-xs line-clamp-2"
                        style={{ color: "var(--accent-text)" }}
                      >
                        {post.hashtags}
                      </p>
                    )}
                  </div>
                </div>

                <div
                  className="pt-3 border-t flex flex-wrap items-center justify-between gap-2"
                  style={{ borderColor: "var(--border)" }}
                >
                  <div className="flex flex-wrap gap-2">
                    {post.status !== "APPROVED" &&
                      post.status !== "PUBLISHED" && (
                        <button
                          type="button"
                          disabled={isRegenerating}
                          onClick={() => handleApprove(post.id)}
                          className="ds-btn text-xs py-1.5"
                          style={{ color: "var(--c-ok)" }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                        </button>
                      )}

                    {post.status !== "PUBLISHED" && (
                      <button
                        type="button"
                        disabled={isRegenerating}
                        onClick={() => openReviseModal(post)}
                        className="ds-btn text-xs py-1.5"
                        style={{ color: "var(--c-err)" }}
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Revise
                      </button>
                    )}

                    <Link
                      href={`/w/${workspaceId}/studio?postId=${post.id}`}
                      className="ds-btn text-xs py-1.5"
                    >
                      <Sliders className="h-3.5 w-3.5" /> Studio
                    </Link>
                  </div>

                  <button
                    type="button"
                    disabled={isRegenerating}
                    onClick={() => openPublishModal(post)}
                    className="ds-btn ds-btn-primary text-xs py-1.5"
                  >
                    <Send className="h-3.5 w-3.5" /> Publish
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Publish / Schedule Modal */}
      {publishTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="ds-panel w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl">Publish Post #{publishTarget.id}</h2>
              <button
                type="button"
                onClick={() => setPublishTarget(null)}
                className="ds-btn p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {connections.length === 0 ? (
              <div className="ds-well p-4 text-xs space-y-2">
                <p>No social channels connected yet for this workspace.</p>
                <Link
                  href={`/w/${workspaceId}/social-accounts`}
                  className="ds-btn ds-btn-primary text-xs"
                >
                  Connect Channels <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <form onSubmit={handlePublishSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label
                    className="text-xs font-medium"
                    style={{ color: "var(--muted)" }}
                  >
                    Select Target Channels
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {connections.map((conn) => (
                      <label
                        key={conn.id}
                        className="ds-well p-3 flex items-center gap-3 cursor-pointer text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={selectedConnIds.includes(conn.id)}
                          onChange={() => toggleConn(conn.id)}
                        />
                        <span className="font-semibold">{conn.platform}</span>
                        <span style={{ color: "var(--muted)" }}>
                          {conn.accountName}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    className="text-xs font-medium"
                    style={{ color: "var(--muted)" }}
                  >
                    Schedule Time (leave blank to publish immediately)
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="ds-input"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPublishTarget(null)}
                    className="ds-btn text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={publishing || selectedConnIds.length === 0}
                    className="ds-btn ds-btn-primary text-xs"
                  >
                    {publishing
                      ? "Publishing..."
                      : scheduledAt
                        ? "Schedule Post"
                        : `Publish Now (${selectedConnIds.length})`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Revise & Regenerate Modal */}
      {reviseTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
          <div className="ds-panel w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold">
                  Revise Post #{reviseTarget.id}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                  {reviseTarget.title}
                </p>
              </div>
              <button
                type="button"
                disabled={submittingRevise}
                onClick={() => setReviseTarget(null)}
                className="ds-btn p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleReviseSubmit} className="space-y-4">
              <textarea
                rows={4}
                required
                disabled={submittingRevise}
                value={reviseFeedback}
                onChange={(e) => setReviseFeedback(e.target.value)}
                placeholder="Tell GO Studio AI what to change (e.g. 'Add a bright close-up tea pour image and shorten the hook')..."
                className="ds-input text-sm"
              />

              <label className="flex items-center gap-2.5 text-xs cursor-pointer ds-well p-3">
                <input
                  type="checkbox"
                  checked={regenerateNow}
                  disabled={submittingRevise}
                  onChange={(e) => setRegenerateNow(e.target.checked)}
                />
                <span>
                  Save to Brand Memory (RAG) <strong>&amp; regenerate caption + visual now</strong>
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={submittingRevise}
                  onClick={() => setReviseTarget(null)}
                  className="ds-btn text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRevise || !reviseFeedback.trim()}
                  className="ds-btn ds-btn-primary text-xs"
                >
                  {submittingRevise ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Queueing Revision...</span>
                    </>
                  ) : regenerateNow ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Save &amp; Regenerate Post</span>
                    </>
                  ) : (
                    <span>Save Feedback Only</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
