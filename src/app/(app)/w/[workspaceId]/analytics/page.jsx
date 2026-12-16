"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  CalendarClock,
  Clock,
  AlertCircle,
  Loader2,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { getWorkspaceAnalytics } from "@/lib/insightsApi";
import { errorMessage } from "@/lib/api";

export default function AnalyticsPage() {
  const { workspaceId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getWorkspaceAnalytics(workspaceId);
      setData(res || {});
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    if (workspaceId) loadAnalytics();
  }, [workspaceId, loadAnalytics]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl">
        <div
          className="ds-panel p-12 flex items-center justify-center gap-2 text-sm"
          style={{ color: "var(--muted)" }}
        >
          <Loader2 className="h-4 w-4 animate-spin" /> Loading workspace
          insights...
        </div>
      </div>
    );
  }

  const totals = data?.totals || {};
  const byStatus = data?.byStatus || {};
  const byPlatform = data?.byPlatform || {};
  const monthlyActivity = Array.isArray(data?.monthlyActivity)
    ? data.monthlyActivity
    : [];
  const upcoming = Array.isArray(data?.upcoming) ? data.upcoming : [];

  const totalPosts =
    totals.posts ??
    Object.values(byStatus).reduce((sum, n) => sum + (Number(n) || 0), 0);
  const publishedCount = totals.published ?? byStatus.PUBLISHED ?? 0;
  const scheduledCount = totals.scheduled ?? byStatus.SCHEDULED ?? 0;
  const pendingCount = totals.pendingApproval ?? byStatus.PENDING_APPROVAL ?? 0;
  const failedCount = totals.failed ?? byStatus.FAILED ?? 0;

  const maxActivity = Math.max(
    1,
    ...monthlyActivity.map(
      (m) => (Number(m.published) || 0) + (Number(m.scheduled) || 0),
    ),
  );

  const platformEntries = Object.entries(byPlatform);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="ds-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div
            className="inline-flex items-center gap-2 text-xs font-medium"
            style={{ color: "var(--accent-text)" }}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Workspace Insights</span>
          </div>
          <h1 className="text-2xl sm:text-3xl">Automation Analytics</h1>
          <p className="text-xs sm:text-sm" style={{ color: "var(--muted)" }}>
            Track published output, scheduled pipeline, and channel
            distribution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadAnalytics}
            className="ds-btn text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <Link
            href={`/w/${workspaceId}/studio/ai`}
            className="ds-btn ds-btn-primary text-xs"
          >
            <Sparkles className="h-3.5 w-3.5" /> AI Command Center
          </Link>
        </div>
      </div>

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

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ds-panel p-4 space-y-2">
          <div
            className="flex items-center justify-between text-xs"
            style={{ color: "var(--muted)" }}
          >
            <span>Total Posts</span>
            <BarChart3
              className="h-4 w-4"
              style={{ color: "var(--accent-text)" }}
            />
          </div>
          <p className="text-2xl font-semibold">{totalPosts}</p>
        </div>

        <div className="ds-panel p-4 space-y-2">
          <div
            className="flex items-center justify-between text-xs"
            style={{ color: "var(--muted)" }}
          >
            <span>Published</span>
            <CheckCircle2
              className="h-4 w-4"
              style={{ color: "var(--c-ok)" }}
            />
          </div>
          <p className="text-2xl font-semibold">{publishedCount}</p>
        </div>

        <div className="ds-panel p-4 space-y-2">
          <div
            className="flex items-center justify-between text-xs"
            style={{ color: "var(--muted)" }}
          >
            <span>Scheduled</span>
            <CalendarClock
              className="h-4 w-4"
              style={{ color: "var(--accent-text)" }}
            />
          </div>
          <p className="text-2xl font-semibold">{scheduledCount}</p>
        </div>

        <div className="ds-panel p-4 space-y-2">
          <div
            className="flex items-center justify-between text-xs"
            style={{ color: "var(--muted)" }}
          >
            <span>Pending / Failed</span>
            {failedCount > 0 ? (
              <AlertCircle
                className="h-4 w-4"
                style={{ color: "var(--c-err)" }}
              />
            ) : (
              <Clock className="h-4 w-4" style={{ color: "var(--c-warn)" }} />
            )}
          </div>
          <p className="text-2xl font-semibold">
            {pendingCount}
            {failedCount > 0 && (
              <span
                className="text-xs font-normal ml-2"
                style={{ color: "var(--c-err)" }}
              >
                ({failedCount} failed)
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Monthly Activity + Channel Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 ds-panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg">Monthly Publishing Activity</h2>
            <span className="text-xs" style={{ color: "var(--muted)" }}>
              Published + Scheduled
            </span>
          </div>

          {monthlyActivity.length === 0 ? (
            <div className="ds-well p-8 text-center space-y-2">
              <p className="text-sm font-medium">No monthly activity yet</p>
              <p className="text-xs" style={{ color: "var(--muted)" }}>
                Generate a content calendar in the AI Command Center or schedule
                posts to see trends here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {monthlyActivity.map((m, idx) => {
                const pub = Number(m.published) || 0;
                const sch = Number(m.scheduled) || 0;
                const total = pub + sch;
                const pct = Math.round((total / maxActivity) * 100);

                return (
                  <div key={m.month || idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">
                        {m.month || `Month ${idx + 1}`}
                      </span>
                      <span style={{ color: "var(--muted)" }}>
                        {pub} published · {sch} scheduled
                      </span>
                    </div>
                    <div
                      className="h-2.5 w-full rounded-full overflow-hidden"
                      style={{ background: "var(--well)" }}
                    >
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          background: "var(--accent)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 ds-panel p-5 space-y-4">
          <h2 className="text-lg">By Channel</h2>
          {platformEntries.length === 0 ? (
            <div
              className="ds-well p-6 text-center text-xs"
              style={{ color: "var(--muted)" }}
            >
              No channel activity recorded yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {platformEntries.map(([platform, count]) => (
                <div
                  key={platform}
                  className="ds-well px-3.5 py-2.5 flex items-center justify-between text-xs"
                >
                  <span className="font-medium">{platform}</span>
                  <span
                    className="pill"
                    style={{ color: "var(--accent-text)" }}
                  >
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Scheduled Posts */}
      {upcoming.length > 0 && (
        <div className="ds-panel p-5 space-y-4">
          <h2 className="text-lg">Upcoming Queue</h2>
          <div className="space-y-2">
            {upcoming.map((item, idx) => (
              <div
                key={item.id || idx}
                className="ds-well p-3 flex items-center justify-between gap-3 text-xs"
              >
                <span className="font-medium truncate">
                  {item.title || `Post #${item.id}`}
                </span>
                <span className="shrink-0" style={{ color: "var(--muted)" }}>
                  {item.scheduledAt || item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
