"use client";

import { useState } from "react";
import { Film, Scissors, Sparkles, Loader2, CheckCircle2 } from "lucide-react";

export default function VideoTimelineEditor({ assets = [], onRenderVideo }) {
  const videoAssets = assets.filter(
    (a) => a.assetType === "VIDEO" || (a.url || "").endsWith(".mp4"),
  );
  const [selectedUrl, setSelectedUrl] = useState(videoAssets[0]?.url || "");
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(15);
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [overlayText, setOverlayText] = useState("");
  const [rendering, setRendering] = useState(false);
  const [renderResult, setRenderResult] = useState("");

  async function handleRender(e) {
    e.preventDefault();
    if (!onRenderVideo) return;
    setRendering(true);
    setRenderResult("");
    try {
      const res = await onRenderVideo({
        sourceUrl: selectedUrl,
        startSec: Number(startSec),
        endSec: Number(endSec),
        aspectRatio,
        overlayText: overlayText.trim(),
      });
      setRenderResult(
        res?.outputUrl || "Render queued with FFmpeg successfully.",
      );
    } finally {
      setRendering(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 ds-panel p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg flex items-center gap-2">
            <Film className="h-4 w-4" style={{ color: "var(--accent-text)" }} />
            Video Preview
          </h2>
          <span className="pill" style={{ color: "var(--accent-text)" }}>
            {aspectRatio}
          </span>
        </div>

        <div className="ds-well rounded-xl aspect-video flex items-center justify-center overflow-hidden">
          {selectedUrl ? (
            <video
              src={selectedUrl}
              controls
              className="h-full w-full object-contain"
            />
          ) : (
            <p
              className="text-xs px-4 text-center"
              style={{ color: "var(--muted)" }}
            >
              Upload a video clip in the Assets tab or paste a video URL to
              preview and trim.
            </p>
          )}
        </div>

        {renderResult && (
          <div
            className="ds-well p-3 text-xs flex items-center gap-2"
            style={{ color: "var(--c-ok)" }}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span className="break-all">{renderResult}</span>
          </div>
        )}
      </div>

      <form
        onSubmit={handleRender}
        className="lg:col-span-5 ds-panel p-5 space-y-4"
      >
        <h2 className="text-lg flex items-center gap-2">
          <Scissors
            className="h-4 w-4"
            style={{ color: "var(--accent-text)" }}
          />
          Timeline & FFmpeg Render
        </h2>

        <div className="space-y-1.5">
          <label
            className="text-xs font-medium"
            style={{ color: "var(--muted)" }}
          >
            Source Video URL
          </label>
          <input
            type="text"
            required
            value={selectedUrl}
            onChange={(e) => setSelectedUrl(e.target.value)}
            placeholder="https://... or /uploads/clip.mp4"
            className="ds-input text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              className="text-xs font-medium"
              style={{ color: "var(--muted)" }}
            >
              Trim Start (sec)
            </label>
            <input
              type="number"
              min={0}
              value={startSec}
              onChange={(e) => setStartSec(e.target.value)}
              className="ds-input text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <label
              className="text-xs font-medium"
              style={{ color: "var(--muted)" }}
            >
              Trim End (sec)
            </label>
            <input
              type="number"
              min={1}
              value={endSec}
              onChange={(e) => setEndSec(e.target.value)}
              className="ds-input text-xs"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            className="text-xs font-medium"
            style={{ color: "var(--muted)" }}
          >
            Output Aspect Ratio
          </label>
          <select
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value)}
            className="ds-input text-xs"
          >
            <option value="9:16">9:16 — Reels / Shorts</option>
            <option value="1:1">1:1 — Square Feed</option>
            <option value="16:9">16:9 — YouTube / LinkedIn</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            className="text-xs font-medium"
            style={{ color: "var(--muted)" }}
          >
            Caption / Hook Overlay (optional)
          </label>
          <input
            type="text"
            value={overlayText}
            onChange={(e) => setOverlayText(e.target.value)}
            placeholder="e.g. Weekend Drop Live Now"
            className="ds-input text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={rendering || !selectedUrl}
          className="ds-btn ds-btn-primary w-full text-xs py-2.5"
        >
          {rendering ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          <span>
            {rendering ? "Rendering via FFmpeg..." : "Render MP4 with FFmpeg"}
          </span>
        </button>
      </form>
    </div>
  );
}
