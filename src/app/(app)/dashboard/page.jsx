"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import {
  FileText,
  CheckCircle2,
  Clock,
  Hourglass,
  AlertTriangle,
  CalendarDays,
  Sparkles,
  Send,
  Share2,
  Activity,
  ExternalLink,
  ArrowRight,
  Loader2,
  Sliders,
  Bot,
  RefreshCw,
  Layers,
  Image as ImageIcon,
  Film,
} from "lucide-react";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useWorkspace } from "@/context/WorkspaceContext";
import { getPosts } from "@/lib/contentApi";
import {
  getQuotaUsage,
  listGenerationJobs,
  listSocialConnections,
  listPublishJobs,
} from "@/lib/automationApi";


const STATUS_BADGE = {
  DRAFT: { label: "Concept", color: "#ef4444" },
  PENDING_APPROVAL: { label: "Needs Approval", color: "var(--c-warn)" },
  APPROVED: { label: "Approved", color: "var(--c-info)" },
  SCHEDULED: { label: "Scheduled", color: "var(--accent-text)" },
  PUBLISHING: { label: "Publishing...", color: "var(--accent-text)" },
  PUBLISHED: { label: "Published", color: "var(--c-ok)" },
  FAILED: { label: "Failed", color: "var(--c-err)" },
};

function parseDateSafe(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatShortDate(iso) {
  const d = parseDateSafe(iso);
  if (!d) return "Unscheduled";
  return d.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { workspaces = [], current } = useWorkspace() || {};
  const workspace = current || workspaces[0] || null;
  const wid = workspace?.id;

  const [posts, setPosts] = useState([]);
  const [connections, setConnections] = useState([]);
  const [publishJobs, setPublishJobs] = useState([]);
  const [genJobs, setGenJobs] = useState([]);
  const [quota, setQuota] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(
    async ({ silent = false } = {}) => {
      if (!wid) {
        setLoading(false);
        return;
      }
      if (!silent) setLoading(true);
      else setRefreshing(true);
      setError("");

      try {
               const [postsRes, connsRes, jobsRes, quotaRes, pubJobsRes] =
          await Promise.all([
            getPosts(wid, { status: "ALL", platform: "ALL" }).catch(() => []),
            listSocialConnections(wid).catch(() => []),
            listGenerationJobs(wid).catch(() => []),
            getQuotaUsage(wid).catch(() => null),
            listPublishJobs(wid).catch(() => []),
          ]);


        setPosts(Array.isArray(postsRes) ? postsRes : []);
        setConnections(Array.isArray(connsRes) ? connsRes : []);
        setGenJobs(Array.isArray(jobsRes) ? jobsRes : []);
        setQuota(quotaRes);
        setPublishJobs(Array.isArray(pubJobsRes) ? pubJobsRes : []);
      } catch (err) {
        setError(errorMessage(err) || "Could not load dashboard overview.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [wid],
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Derived metrics
  const stats = useMemo(() => {
    const total = posts.length;
    const published = posts.filter((p) => p.status === "PUBLISHED").length;
    const scheduled = posts.filter(
      (p) =>
        p.status === "SCHEDULED" ||
        p.status === "APPROVED" ||
        p.status === "PUBLISHING",
    ).length;
    const pending = posts.filter((p) => p.status === "PENDING_APPROVAL").length;
    const failed = posts.filter((p) => p.status === "FAILED").length;
    const drafts = posts.filter((p) => p.status === "DRAFT").length;
    return { total, published, scheduled, pending, failed, drafts };
  }, [posts]);

  const upcomingPosts = useMemo(() => {
    return posts
      .filter(
        (p) =>
          p.scheduledAt &&
          ["SCHEDULED", "APPROVED", "PENDING_APPROVAL", "DRAFT"].includes(
            p.status,
          ),
      )
      .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
      .slice(0, 6);
  }, [posts]);

  const pendingApprovalPosts = useMemo(() => {
    return posts
      .filter((p) => p.status === "PENDING_APPROVAL")
      .slice(0, 4);
  }, [posts]);

  const activeGenJobs = useMemo(
    () =>
      genJobs.filter(
        (j) => j.status === "QUEUED" || j.status === "PROCESSING",
      ),
    [genJobs],
  );

  const recentPublishJobs = useMemo(
    () => publishJobs.slice(0, 6),
    [publishJobs],
  );

  // Empty state if user has no workspace yet
  if (!wid && !loading) {
    return (
      <div className="mx-auto max-w-2xl py-16">
        <div className="ds-panel p-8 text-center space-y-4">
          <span
            className="inline-flex h-12 w-12 items-center justify-center rounded-2xl mx-auto"
            style={{
              background: "color-mix(in srgb, var(--accent) 15%, var(--well))",
              color: "var(--accent-text)",
            }}
          >
            <Layers className="h-6 w-6" />
          </span>
          <h1 className="text-2xl font-medium">Create your first workspace</h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Set up a brand workspace to unlock your AI content calendar, social
            channel auto-publishing, and live analytics.
          </p>
          <Link href="/workspaces" className="ds-btn ds-btn-primary text-xs">
            Go to Workspaces <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Top Hero Header & Quick Actions */}
      <div className="ds-panel p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-medium"
              style={{ color: "var(--accent-text)" }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {workspace?.name || "Workspace"} Command Center
            </span>
            {quota?.planTier && (
              <span className="pill text-[10px] font-semibold uppercase tracking-wide">
                {quota.planTier} Plan
              </span>
            )}
            {activeGenJobs.length > 0 && (
              <span
                className="pill text-[10px] inline-flex items-center gap-1"
                style={{ color: "var(--accent-text)" }}
              >
                <Loader2 className="h-3 w-3 animate-spin" />
                {activeGenJobs.length} AI job
                {activeGenJobs.length > 1 ? "s" : ""} running
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">
            Welcome back{user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}
          </h1>
          <p className="text-xs sm:text-sm" style={{ color: "var(--muted)" }}>
            Track scheduled posts, approve AI drafts, and monitor automated
            publishing across your connected channels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadDashboard({ silent: true })}
            disabled={refreshing}
            className="ds-btn text-xs"
            title="Refresh dashboard"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
          <Link href={`/w/${wid}/studio/ai`} className="ds-btn text-xs">
            <Bot className="h-3.5 w-3.5" /> AI Calendar &amp; Ideas
          </Link>
          <Link href={`/w/${wid}/publishing`} className="ds-btn text-xs">
            <Send className="h-3.5 w-3.5" /> Approval Queue
          </Link>
          <Link
            href={`/w/${wid}/calendar`}
            className="ds-btn ds-btn-primary text-xs"
          >
            <CalendarDays className="h-3.5 w-3.5" /> Open Calendar
          </Link>
        </div>
      </div>

      {error && (
        <div
          className="ds-well p-3.5 text-xs"
          style={{ color: "var(--c-err)" }}
        >
          {error}
        </div>
      )}

      {/* 5-Card Live KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          {
            label: "Total posts",
            value: stats.total,
            sub: `${stats.drafts} concept${stats.drafts === 1 ? "" : "s"}`,
            icon: FileText,
            color: "var(--accent-text)",
            href: `/w/${wid}/calendar`,
          },
          {
            label: "Published",
            value: stats.published,
            sub: "Live on channels",
            icon: CheckCircle2,
            color: "var(--c-ok)",
            href: `/w/${wid}/queue?tab=publish`,
          },
          {
            label: "Scheduled",
            value: stats.scheduled,
            sub: "Auto-publish armed",
            icon: Clock,
            color: "var(--c-info)",
            href: `/w/${wid}/calendar`,
          },
          {
            label: "Pending approval",
            value: stats.pending,
            sub: stats.pending > 0 ? "Needs your review" : "All caught up",
            icon: Hourglass,
            color: "var(--c-warn)",
            href: `/w/${wid}/publishing`,
          },
          {
            label: "Failed",
            value: stats.failed,
            sub: stats.failed > 0 ? "Check publish logs" : "No errors",
            icon: AlertTriangle,
            color: "var(--c-err)",
            href: `/w/${wid}/queue?tab=publish`,
          },
        ].map(({ label, value, sub, icon: Icon, color, href }) => (
          <Link
            key={label}
            href={href}
            className="ds-panel p-5 space-y-3 hover:brightness-[1.02] transition-all block"
          >
            <div className="flex items-center justify-between">
              <span
                className="h-9 w-9 rounded-xl ds-well flex items-center justify-center"
                style={{ color }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <ArrowRight
                className="h-3.5 w-3.5 opacity-40"
                style={{ color: "var(--muted)" }}
              />
            </div>
            <div>
              <p className="text-3xl font-semibold tracking-tight">
                {loading ? "—" : value}
              </p>
              <p className="text-xs font-medium mt-0.5">{label}</p>
              <p className="text-[11px] mt-0.5" style={{ color: "var(--muted)" }}>
                {sub}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Main 2-Column Command Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN (2/3): Upcoming Posts + Pending Approval + Recent Publish Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Upcoming & Planned Posts */}
          <div className="ds-panel p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-medium">Upcoming posts</h2>
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  Next posts lined up on your content calendar
                </p>
              </div>
              <Link
                href={`/w/${wid}/calendar`}
                className="ds-btn text-xs py-1.5"
              >
                View Calendar <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div
                className="py-10 flex items-center justify-center gap-2 text-xs"
                style={{ color: "var(--muted)" }}
              >
                <Loader2 className="h-4 w-4 animate-spin" /> Loading schedule...
              </div>
            ) : upcomingPosts.length === 0 ? (
              <div className="ds-well p-6 text-center space-y-2">
                <p className="text-sm font-medium">Nothing scheduled yet</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  Build a monthly plan with AI or add a post directly onto your
                  calendar.
                </p>
                <Link
                  href={`/w/${wid}/calendar`}
                  className="ds-btn ds-btn-primary text-xs mt-1"
                >
                  Open Content Calendar
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingPosts.map((post) => {
                  const st = STATUS_BADGE[post.status] || STATUS_BADGE.DRAFT;
                  const platformLabel =
                    post.platforms?.map((pl) => pl.platform).join(", ") ||
                    "SOCIAL";
                  const isVideo =
                    post.mediaUrl &&
                    post.mediaUrl.toLowerCase().endsWith(".mp4");

                  return (
                    <div
                      key={post.id}
                      className="ds-well p-3 rounded-xl flex items-center gap-3.5"
                    >
                      <div
                        className="h-12 w-12 rounded-lg overflow-hidden shrink-0 border flex items-center justify-center"
                        style={{
                          background: "var(--surface)",
                          borderColor: "var(--border)",
                        }}
                      >
                        {post.mediaUrl ? (
                          isVideo ? (
                            <Film
                              className="h-5 w-5"
                              style={{ color: "var(--accent-text)" }}
                            />
                          ) : (
                            <img
                              src={post.mediaUrl}
                              alt={post.title}
                              className="h-full w-full object-cover"
                            />
                          )
                        ) : (
                          <ImageIcon
                            className="h-4 w-4"
                            style={{ color: "var(--muted)" }}
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium truncate">
                            {post.title}
                          </p>
                          <span className="pill text-[10px]">
                            {platformLabel}
                          </span>
                        </div>
                        <div
                          className="flex flex-wrap items-center gap-3 text-[11px] mt-1"
                          style={{ color: "var(--muted)" }}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatShortDate(post.scheduledAt)}
                          </span>
                          <span style={{ color: st.color }}>● {st.label}</span>
                        </div>
                      </div>

                      <Link
                        href={`/w/${wid}/studio?postId=${post.id}`}
                        className="ds-btn text-xs py-1.5 px-2.5 shrink-0"
                      >
                        <Sliders className="h-3.5 w-3.5" /> Studio
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pending Approval Action Queue */}
          {pendingApprovalPosts.length > 0 && (
            <div className="ds-panel p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-medium">
                    Awaiting your approval ({stats.pending})
                  </h2>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    Generated posts ready to review, revise, or publish
                  </p>
                </div>
                <Link
                  href={`/w/${wid}/publishing`}
                  className="ds-btn ds-btn-primary text-xs py-1.5"
                >
                  Review All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pendingApprovalPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/w/${wid}/publishing`}
                    className="ds-well p-3.5 rounded-xl flex items-start gap-3 hover:opacity-95 transition-opacity"
                  >
                    <div
                      className="h-14 w-14 rounded-lg overflow-hidden shrink-0 border flex items-center justify-center"
                      style={{
                        background: "var(--surface)",
                        borderColor: "var(--border)",
                      }}
                    >
                      {post.mediaUrl &&
                      !post.mediaUrl.toLowerCase().endsWith(".mp4") ? (
                        <img
                          src={post.mediaUrl}
                          alt={post.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Sparkles
                          className="h-4 w-4"
                          style={{ color: "var(--accent-text)" }}
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-xs font-semibold line-clamp-1">
                        {post.title}
                      </p>
                      <p
                        className="text-[11px] line-clamp-2"
                        style={{ color: "var(--muted)" }}
                      >
                        {post.masterCaption || "Ready for approval"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Recent Publish Jobs */}
          <div className="ds-panel p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-medium">Recent publish activity</h2>
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  Live automated uploads to Facebook and connected channels
                </p>
              </div>
              <Link
                href={`/w/${wid}/queue?tab=publish`}
                className="ds-btn text-xs py-1.5"
              >
                All Jobs <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {recentPublishJobs.length === 0 ? (
              <div
                className="ds-well p-5 text-xs text-center"
                style={{ color: "var(--muted)" }}
              >
                No publish jobs recorded yet. Approve or publish a post to see
                live delivery logs here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="ds-table">
                  <thead>
                    <tr>
                      <th>Post</th>
                      <th>Platform</th>
                      <th>Scheduled</th>
                      <th>Status</th>
                      <th className="text-right">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPublishJobs.map((job) => {
                      const color =
                        job.status === "PUBLISHED"
                          ? "var(--c-ok)"
                          : job.status === "FAILED"
                            ? "var(--c-err)"
                            : "var(--accent-text)";
                      return (
                        <tr key={job.id}>
                          <td className="font-mono text-xs">
                            Post #{job.postId}
                          </td>
                          <td className="text-xs font-medium">
                            {job.platform}
                          </td>
                          <td
                            className="text-xs whitespace-nowrap"
                            style={{ color: "var(--muted)" }}
                          >
                            {formatShortDate(job.publishedAt || job.scheduledAt)}
                          </td>
                          <td>
                            <span className="pill text-[11px]" style={{ color }}>
                              {job.status}
                            </span>
                          </td>
                          <td className="text-right text-xs">
                            {job.externalPostUrl ? (
                              <a
                                href={job.externalPostUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 underline"
                                style={{ color: "var(--accent-text)" }}
                              >
                                View Live <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : job.errorMessage ? (
                              <span
                                className="line-clamp-1 max-w-[180px] inline-block"
                                style={{ color: "var(--c-err)" }}
                                title={job.errorMessage}
                              >
                                {job.errorMessage}
                              </span>
                            ) : (
                              <span style={{ color: "var(--muted)" }}>—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (1/3): Connected Channels + Quotas + AI Queue */}
        <div className="space-y-6">
          {/* Connected Channels */}
          <div className="ds-panel p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Share2
                  className="h-4 w-4"
                  style={{ color: "var(--accent-text)" }}
                />
                <h2 className="text-base font-medium">Connected channels</h2>
              </div>
              <Link
                href={`/w/${wid}/social-accounts`}
                className="text-xs underline"
                style={{ color: "var(--accent-text)" }}
              >
                Manage
              </Link>
            </div>

            {connections.length === 0 ? (
              <div className="ds-well p-4 text-center space-y-2">
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  No social channels connected yet.
                </p>
                <Link
                  href={`/w/${wid}/social-accounts`}
                  className="ds-btn ds-btn-primary text-xs"
                >
                  Connect Facebook / Socials
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {connections.map((conn) => (
                  <div
                    key={conn.id}
                    className="ds-well p-3 rounded-xl flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        {conn.accountName}
                      </p>
                      <p
                        className="text-[11px]"
                        style={{ color: "var(--muted)" }}
                      >
                        {conn.platform}
                      </p>
                    </div>
                    <span
                      className="pill text-[10px] shrink-0"
                      style={{ color: "var(--c-ok)" }}
                    >
                      ● Connected
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Plan & Quota Usage */}
          <div className="ds-panel p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-medium">Plan &amp; AI quotas</h2>
              <Link
                href={`/w/${wid}/subscription`}
                className="text-xs underline"
                style={{ color: "var(--accent-text)" }}
              >
                Details
              </Link>
            </div>

            {!quota ? (
              <p className="text-xs" style={{ color: "var(--muted)" }}>
                Quota usage will appear once your workspace plan loads.
              </p>
            ) : (
              <div className="space-y-3.5">
                {[
                  {
                    label: "Monthly Posts",
                    used: quota.postsUsed ?? stats.total,
                    limit: quota.monthlyPostLimit ?? quota.maxPostsPerMonth,
                  },
                  {
                    label: "AI Images",
                    used: quota.imagesUsed ?? 0,
                    limit: quota.monthlyImageLimit ?? quota.maxImagesPerMonth,
                  },
                  {
                    label: "AI Videos",
                    used: quota.videosUsed ?? 0,
                    limit: quota.monthlyVideoLimit ?? quota.maxVideosPerMonth,
                  },
                ]
                  .filter((q) => typeof q.limit === "number" && q.limit > 0)
                  .map((q) => {
                    const pct = Math.min(
                      100,
                      Math.round((q.used / q.limit) * 100),
                    );
                    return (
                      <div key={q.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span style={{ color: "var(--muted)" }}>
                            {q.label}
                          </span>
                          <span className="font-mono font-medium">
                            {q.used} / {q.limit}
                          </span>
                        </div>
                        <div
                          className="h-2 rounded-full overflow-hidden"
                          style={{ background: "var(--well)" }}
                        >
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${pct}%`,
                              background:
                                pct >= 90 ? "var(--c-err)" : "var(--accent)",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}

                {quota.allowedPlatforms?.length > 0 && (
                  <div className="pt-2 border-t flex flex-wrap gap-1.5" style={{ borderColor: "var(--border)" }}>
                    {quota.allowedPlatforms.map((pl) => (
                      <span key={pl} className="pill text-[10px]">
                        {pl}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Live AI Generation Queue */}
          <div className="ds-panel p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity
                  className="h-4 w-4"
                  style={{ color: "var(--accent-text)" }}
                />
                <h2 className="text-base font-medium">AI queue monitor</h2>
              </div>
              <Link
                href={`/w/${wid}/queue?tab=generation`}
                className="text-xs underline"
                style={{ color: "var(--accent-text)" }}
              >
                Open
              </Link>
            </div>

            {genJobs.length === 0 ? (
              <p className="text-xs" style={{ color: "var(--muted)" }}>
                No background AI generation jobs yet.
              </p>
            ) : (
              <div className="space-y-2">
                {genJobs.slice(0, 4).map((job) => (
                  <div
                    key={job.id}
                    className="ds-well p-2.5 rounded-xl flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="truncate font-medium">
                      Post #{job.postId} · {job.jobType || "GENERATE"}
                    </span>
                    <span
                      className="pill text-[10px] shrink-0"
                      style={{
                        color:
                          job.status === "COMPLETED"
                            ? "var(--c-ok)"
                            : job.status === "FAILED"
                              ? "var(--c-err)"
                              : "var(--accent-text)",
                      }}
                    >
                      {job.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
