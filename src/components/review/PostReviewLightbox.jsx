"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  X,
  CheckCircle2,
  RefreshCw,
  Sliders,
  Send,
  Loader2,
  CalendarClock,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Film,
  Layers,
  Image as ImageIcon,
  FileText,
} from "lucide-react";
import {
  enqueuePostGeneration,
  publishPostToChannels,
  approvePost,
} from "@/lib/automationApi";
import { errorMessage } from "@/lib/api";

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

export default function PostReviewLightbox({
  open,
  post,
  workspaceId,
  connections = [],
  maxRemakes = 2,
  onClose,
  onUpdated,
  onPrev = null,
  onNext = null,
  currentIndex = null,
  totalCount = null,
}) {
  const [selectedConnIds, setSelectedConnIds] = useState([]);
  const [scheduledAt, setScheduledAt] = useState("");
  const [remakePrompt, setRemakePrompt] = useState("");
  const [showRemakeBox, setShowRemakeBox] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const slides = useMemo(() => {
    if (!post) return [];
    if (Array.isArray(post.mediaUrls) && post.mediaUrls.length > 0) {
      return post.mediaUrls.filter(Boolean);
    }
    const single = post.mediaUrl || post.imageUrl || post.thumbnailUrl;
    return single ? [single] : [];
  }, [post]);

  useEffect(() => {
    if (!post) return;
    setSelectedConnIds(connections.map((c) => c.id));
    setScheduledAt("");
    setRemakePrompt("");
    setShowRemakeBox(false);
    setSlideIdx(0);
    setError("");
  }, [post, connections]);

  if (!open || !post) return null;

  const activeMediaUrl = slides[slideIdx] || slides[0] || "";
  const isVideo =
    activeMediaUrl && activeMediaUrl.toLowerCase().endsWith(".mp4");
  const isCarousel = slides.length > 1;
  const formatMeta = getFormatMeta(post, slides);
  const FormatIcon = formatMeta.icon;

  const remakesUsed = post.remakeCount ?? 0;
  const remakesLeft = Math.max(0, maxRemakes - remakesUsed);

  function toggleConn(id) {
    setSelectedConnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function prevSlide() {
    setSlideIdx((i) => (i === 0 ? slides.length - 1 : i - 1));
  }

  function nextSlide() {
    setSlideIdx((i) => (i === slides.length - 1 ? 0 : i + 1));
  }

  async function handleRemake() {
    setBusy("remake");
    setError("");
    try {
      await enqueuePostGeneration(workspaceId, post.id, {
        isRemake: true,
        promptOverride: remakePrompt.trim() || null,
      });
      setShowRemakeBox(false);
      if (onUpdated) await onUpdated("Remake queued in background worker.");
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  async function handleApproveOnly() {
    setBusy("approve");
    setError("");
    try {
      await approvePost(workspaceId, post.id);
      if (onUpdated) await onUpdated(`Post #${post.id} approved.`);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  async function handleApproveAndPublish(e) {
    e.preventDefault();
    if (selectedConnIds.length === 0) {
      setError("Select at least one connected channel.");
      return;
    }
    setBusy("publish");
    setError("");
    try {
      const iso = scheduledAt ? new Date(scheduledAt).toISOString() : null;
      await publishPostToChannels(workspaceId, post.id, {
        connectionIds: selectedConnIds,
        scheduledAt: iso,
      });
      if (onUpdated) {
        await onUpdated(
          iso
            ? `Post #${post.id} approved & scheduled for auto-publish!`
            : `Post #${post.id} published to ${selectedConnIds.length} channel(s)!`,
        );
      }
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="ds-panel w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Top Bar */}
        <div
          className="px-5 py-3.5 border-b flex items-center justify-between gap-3"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="pill text-[11px] font-mono shrink-0">
              POST #{post.id}
            </span>
            <span
              className="pill text-[10px] font-semibold inline-flex items-center gap-1 shrink-0"
              style={{ color: formatMeta.color }}
            >
              <FormatIcon className="h-3 w-3" />
              {formatMeta.label}
            </span>
            <h2 className="text-base font-semibold truncate">
              {post.title || "Untitled Post"}
            </h2>
            {totalCount > 1 && currentIndex !== null && (
              <span
                className="text-xs font-mono shrink-0"
                style={{ color: "var(--muted)" }}
              >
                ({currentIndex + 1} / {totalCount})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {totalCount > 1 && (
              <div className="flex items-center gap-1 mr-1">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!onPrev}
                  className="ds-btn p-1.5"
                  aria-label="Previous post"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!onNext}
                  className="ds-btn p-1.5"
                  aria-label="Next post"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            <Link
              href={`/w/${workspaceId}/studio?postId=${post.id}`}
              className="ds-btn text-xs py-1.5"
            >
              <Sliders className="h-3.5 w-3.5" /> Open in Studio
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="ds-btn p-1.5"
              aria-label="Close lightbox"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body: Split Media Preview + Review/Publish Controls */}
        <div
          className="flex-1 overflow-y-auto grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x"
          style={{ borderColor: "var(--border)" }}
        >
          {/* Left: Slidable Media & Caption Preview */}
          <div className="p-5 space-y-4">
            <div className="relative ds-well rounded-xl overflow-hidden aspect-square max-h-[380px] flex items-center justify-center bg-black/20">
              {activeMediaUrl ? (
                isVideo ? (
                  <video
                    key={activeMediaUrl}
                    src={activeMediaUrl}
                    controls
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <img
                    src={activeMediaUrl}
                    alt={`${post.title || "Preview"} slide ${slideIdx + 1}`}
                    className="h-full w-full object-contain"
                  />
                )
              ) : (
                <p
                  className="text-xs px-4 text-center"
                  style={{ color: "var(--muted)" }}
                >
                  Text-only post or media not attached yet. Click &ldquo;Open in
                  Studio&rdquo; to attach/generate visuals.
                </p>
              )}

              {/* Carousel Slide Controls */}
              {isCarousel && (
                <>
                  <button
                    type="button"
                    onClick={prevSlide}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center transition"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center transition"
                    aria-label="Next slide"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-black/70 text-white backdrop-blur-xs">
                    {slideIdx + 1} / {slides.length}
                  </span>
                </>
              )}
            </div>

            {/* Clickable Carousel Thumbnail Strip */}
            {isCarousel && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {slides.map((url, idx) => {
                  const active = idx === slideIdx;
                  return (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      className="relative h-14 w-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all"
                      style={{
                        borderColor: active
                          ? "var(--accent)"
                          : "var(--border)",
                        opacity: active ? 1 : 0.65,
                      }}
                    >
                      <img
                        src={url}
                        alt={`Slide ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-0.5 right-0.5 px-1 rounded text-[9px] font-mono bg-black/75 text-white">
                        {idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="ds-well p-4 space-y-2">
              <p
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--muted)" }}
              >
                Generated Caption
              </p>
              <p className="text-sm whitespace-pre-wrap leading-relaxed">
                {post.caption ||
                  post.masterCaption ||
                  post.body ||
                  "No caption yet."}
              </p>
            </div>
          </div>

          {/* Right: Remake & Auto-Publish Controls */}
          <div className="p-5 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              {error && (
                <div
                  className="ds-well p-3 text-xs"
                  style={{ color: "var(--c-err)" }}
                >
                  {error}
                </div>
              )}

              {/* Remake Quota Box */}
              <div className="ds-well p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold">AI Remake</p>
                    <p
                      className="text-[11px]"
                      style={{ color: "var(--muted)" }}
                    >
                      Remakes remaining for this post:{" "}
                      <strong>
                        {remakesLeft}/{maxRemakes}
                      </strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={remakesLeft === 0 || busy !== ""}
                    onClick={() => setShowRemakeBox((v) => !v)}
                    className="ds-btn text-xs py-1.5"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {remakesLeft === 0 ? "Limit Reached" : "Remake"}
                  </button>
                </div>

                {showRemakeBox && (
                  <div className="space-y-2 pt-1">
                    <textarea
                      rows={2}
                      value={remakePrompt}
                      onChange={(e) => setRemakePrompt(e.target.value)}
                      placeholder="Optional instructions (e.g. shorter hook, add 20% offer)..."
                      className="ds-input text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleRemake}
                      disabled={busy !== ""}
                      className="ds-btn ds-btn-primary text-xs py-1.5"
                    >
                      {busy === "remake" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5" />
                      )}
                      Queue Remake
                    </button>
                  </div>
                )}
              </div>

              {/* Approve & Auto-Publish Form */}
              <form
                onSubmit={handleApproveAndPublish}
                className="ds-well p-4 space-y-3.5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <CalendarClock
                    className="h-4 w-4"
                    style={{ color: "var(--accent-text)" }}
                  />
                  <span>Approve &amp; Schedule Auto-Publish</span>
                </div>

                {connections.length === 0 ? (
                  <div
                    className="text-xs space-y-2"
                    style={{ color: "var(--muted)" }}
                  >
                    <p>No allowed channels connected yet.</p>
                    <Link
                      href={`/w/${workspaceId}/social-accounts`}
                      className="ds-btn ds-btn-primary text-xs py-1.5"
                    >
                      Connect Channels <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {connections.map((conn) => (
                        <label
                          key={conn.id}
                          className="flex items-center gap-2.5 text-xs p-2 rounded-lg border cursor-pointer"
                          style={{ borderColor: "var(--border)" }}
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

                    <div className="space-y-1">
                      <label
                        className="text-[11px] font-medium"
                        style={{ color: "var(--muted)" }}
                      >
                        Schedule Date &amp; Time (blank = Publish Now)
                      </label>
                      <input
                        type="datetime-local"
                        value={scheduledAt}
                        onChange={(e) => setScheduledAt(e.target.value)}
                        className="ds-input text-xs"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={busy !== "" || selectedConnIds.length === 0}
                        className="ds-btn ds-btn-primary text-xs flex-1 justify-center"
                      >
                        {busy === "publish" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        {scheduledAt
                          ? "Approve & Schedule"
                          : "Approve & Publish Now"}
                      </button>

                      <button
                        type="button"
                        onClick={handleApproveOnly}
                        disabled={busy !== ""}
                        className="ds-btn text-xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve Only
                      </button>
                    </div>
                  </>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
