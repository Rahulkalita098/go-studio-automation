"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import {
  Activity,
  Loader2,
  RefreshCw,
  Image as ImageIcon,
  Film,
  Send,
  Eye,
  LayoutGrid,
} from "lucide-react";
import {
  listGenerationJobs,
  listPublishJobs,
  getWorkspacePosts,
  listSocialConnections,
  getQuotaUsage,
} from "@/lib/automationApi";
import { errorMessage } from "@/lib/api";
import PostReviewLightbox from "@/components/review/PostReviewLightbox";

const TABS = [
  { id: "generation", label: "Generation Queue", icon: Activity },
  { id: "publish", label: "Publish Jobs", icon: Send },
  { id: "images", label: "Generated Images", icon: ImageIcon },
  { id: "videos", label: "Generated Videos", icon: Film },
];

export default function QueueMonitorPage() {
  const { workspaceId } = useParams();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "generation";

  const [tab, setTab] = useState(initialTab);
  const [genJobs, setGenJobs] = useState([]);
  const [pubJobs, setPubJobs] = useState([]);
  const [posts, setPosts] = useState([]);
  const [connections, setConnections] = useState([]);
  const [maxRemakes, setMaxRemakes] = useState(2);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Lightbox gallery state
  const [lightboxList, setLightboxList] = useState([]);
  const [lightboxIdx, setLightboxIdx] = useState(-1);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t && TABS.some((x) => x.id === t)) setTab(t);
  }, [searchParams]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [g, p, postRes, conns, quota] = await Promise.all([
        listGenerationJobs(workspaceId).catch(() => []),
        listPublishJobs(workspaceId).catch(() => []),
        getWorkspacePosts(workspaceId).catch(() => []),
        listSocialConnections(workspaceId).catch(() => []),
        getQuotaUsage(workspaceId).catch(() => null),
      ]);
      setGenJobs(Array.isArray(g) ? g : []);
      setPubJobs(Array.isArray(p) ? p : []);
      setPosts(Array.isArray(postRes) ? postRes : postRes?.items || []);
      const allowed = quota?.allowedPlatforms || [];
      setConnections(
        (Array.isArray(conns) ? conns : []).filter((c) =>
          allowed.length ? allowed.includes(c.platform) : true,
        ),
      );
      if (quota?.maxRemakesPerPost != null)
        setMaxRemakes(quota.maxRemakesPerPost);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    if (workspaceId) loadAll();
  }, [workspaceId, loadAll]);

    const postMap = useMemo(() => {
    const m = new Map();
    for (const p of posts) m.set(p.id, { ...p });
    for (const j of genJobs) {
      if (j.mediaUrl && m.has(j.postId)) {
        const existing = m.get(j.postId);
        if (!existing.mediaUrl) {
          m.set(j.postId, { ...existing, mediaUrl: j.mediaUrl });
        }
      }
    }
    return m;
  }, [posts, genJobs]);


  const completedGeneratedPosts = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const j of genJobs) {
      if (j.status === "COMPLETED" && !seen.has(j.postId)) {
        const post = postMap.get(j.postId);
        if (post) {
          seen.add(j.postId);
          list.push(post);
        }
      }
    }
    return list;
  }, [genJobs, postMap]);

    const allPostsWithMedia = useMemo(() => Array.from(postMap.values()), [postMap]);

  const imagePosts = allPostsWithMedia.filter((p) => {
    const u = p.mediaUrl || p.imageUrl || p.thumbnailUrl || "";
    return u && !u.toLowerCase().endsWith(".mp4");
  });

  const videoPosts = allPostsWithMedia.filter((p) => {
    const u = p.mediaUrl || p.imageUrl || p.thumbnailUrl || "";
    return u && u.toLowerCase().endsWith(".mp4");
  });


  function openLightbox(list, startIndex = 0) {
    if (!list || list.length === 0) return;
    setLightboxList(list);
    setLightboxIdx(startIndex);
  }

  function openSinglePostById(postId) {
    const idx = completedGeneratedPosts.findIndex((p) => p.id === postId);
    if (idx >= 0) {
      openLightbox(completedGeneratedPosts, idx);
      return;
    }
    const fallback = postMap.get(postId);
    if (fallback) openLightbox([fallback], 0);
  }

  const activeLightboxPost =
    lightboxIdx >= 0 && lightboxIdx < lightboxList.length
      ? lightboxList[lightboxIdx]
      : null;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="ds-panel p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium">Queue & Asset Monitor</h1>
          <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
            Monitor background AI generation jobs, auto-publish status, and
            review generated images & videos before editing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {completedGeneratedPosts.length > 0 && (
            <button
              type="button"
              onClick={() => openLightbox(completedGeneratedPosts, 0)}
              className="ds-btn ds-btn-primary text-xs"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              View All Generated in Lightbox ({completedGeneratedPosts.length})
            </button>
          )}
          <button type="button" onClick={loadAll} className="ds-btn text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`ds-btn text-xs ${tab === id ? "ds-btn-primary" : ""}`}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="ds-well p-3.5 text-xs" style={{ color: "var(--c-ok)" }}>
          {notice}
        </div>
      )}
      {error && (
        <div
          className="ds-well p-3.5 text-xs"
          style={{ color: "var(--c-err)" }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="ds-panel p-12 flex justify-center">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : tab === "generation" ? (
        <div className="ds-panel p-5 overflow-x-auto">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Job</th>
                <th>Post</th>
                <th>Type</th>
                <th>Status</th>
                <th>Error</th>
                <th className="text-right">Review</th>
              </tr>
            </thead>
            <tbody>
              {genJobs.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center text-xs py-8"
                    style={{ color: "var(--muted)" }}
                  >
                    No generation jobs queued yet.
                  </td>
                </tr>
              ) : (
                genJobs.map((j) => (
                  <tr key={j.id}>
                    <td className="font-mono text-xs">#{j.id}</td>
                    <td className="font-medium text-xs">{j.postTitle}</td>
                    <td className="text-xs">
                      {j.jobType} {j.isRemake ? "(Remake)" : ""}
                    </td>
                    <td>
                      <span className="pill text-[11px]">{j.status}</span>
                    </td>
                    <td className="text-xs" style={{ color: "var(--c-err)" }}>
                      {j.errorMessage || "—"}
                    </td>
                    <td className="text-right">
                      {j.status === "COMPLETED" && postMap.has(j.postId) ? (
                        <button
                          type="button"
                          onClick={() => openSinglePostById(j.postId)}
                          className="ds-btn ds-btn-primary text-xs py-1 px-2.5"
                        >
                          <Eye className="h-3.5 w-3.5" /> Lightbox
                        </button>
                      ) : (
                        <span
                          className="text-xs"
                          style={{ color: "var(--muted)" }}
                        >
                          —
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : tab === "publish" ? (
        <div className="ds-panel p-5 overflow-x-auto">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Job</th>
                <th>Post</th>
                <th>Platform</th>
                <th>Scheduled</th>
                <th>Status</th>
                <th>Error / Link</th>
              </tr>
            </thead>
            <tbody>
              {pubJobs.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center text-xs py-8"
                    style={{ color: "var(--muted)" }}
                  >
                    No social publish jobs yet.
                  </td>
                </tr>
              ) : (
                pubJobs.map((j) => (
                  <tr key={j.id}>
                    <td className="font-mono text-xs">#{j.id}</td>
                    <td className="font-mono text-xs">Post #{j.postId}</td>
                    <td className="text-xs font-medium">{j.platform}</td>
                    <td className="text-xs" style={{ color: "var(--muted)" }}>
                      {j.scheduledAt
                        ? new Date(j.scheduledAt).toLocaleString()
                        : "Now"}
                    </td>
                    <td>
                      <span className="pill text-[11px]">{j.status}</span>
                    </td>
                    <td className="text-xs">
                      {j.externalPostUrl ? (
                        <a
                          href={j.externalPostUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="underline"
                          style={{ color: "var(--accent-text)" }}
                        >
                          View Post
                        </a>
                      ) : (
                        <span style={{ color: "var(--c-err)" }}>
                          {j.errorMessage || "—"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(tab === "images" ? imagePosts : videoPosts).map((p, idx) => {
            const url = p.mediaUrl || p.imageUrl || p.thumbnailUrl;
            const list = tab === "images" ? imagePosts : videoPosts;
            return (
              <div key={p.id} className="ds-panel p-4 space-y-3">
                <div className="ds-well rounded-xl overflow-hidden aspect-video bg-black/20">
                  {tab === "videos" ? (
                    <video src={url} className="h-full w-full object-cover" />
                  ) : (
                    <img
                      src={url}
                      alt={p.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{p.title}</p>
                    <p
                      className="text-[11px]"
                      style={{ color: "var(--muted)" }}
                    >
                      {p.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openLightbox(list, idx)}
                    className="ds-btn ds-btn-primary text-xs py-1.5"
                  >
                    <Eye className="h-3.5 w-3.5" /> Lightbox
                  </button>
                </div>
              </div>
            );
          })}
          {(tab === "images" ? imagePosts : videoPosts).length === 0 && (
            <div
              className="ds-panel p-10 col-span-full text-center text-xs"
              style={{ color: "var(--muted)" }}
            >
              No generated {tab} yet.
            </div>
          )}
        </div>
      )}

      <PostReviewLightbox
        open={Boolean(activeLightboxPost)}
        post={activeLightboxPost}
        workspaceId={workspaceId}
        connections={connections}
        maxRemakes={maxRemakes}
        currentIndex={lightboxIdx}
        totalCount={lightboxList.length}
        onPrev={
          lightboxList.length > 1
            ? () =>
                setLightboxIdx(
                  (i) => (i - 1 + lightboxList.length) % lightboxList.length,
                )
            : null
        }
        onNext={
          lightboxList.length > 1
            ? () => setLightboxIdx((i) => (i + 1) % lightboxList.length)
            : null
        }
        onClose={() => {
          setLightboxIdx(-1);
          setLightboxList([]);
        }}
        onUpdated={async (msg) => {
          setNotice(msg);
          await loadAll();
        }}
      />
    </div>
  );
}
