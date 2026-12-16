"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import {
  Image as ImageIcon,
  Film,
  Upload,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ExternalLink,
  Plus,
  FolderOpen,
  Layers,
} from "lucide-react";
import {
  listStudioAssets,
  uploadStudioAsset,
  listStudioProjects,
  saveStudioProject,
  updateStudioProject,
  exportStudioProject,
  triggerFfmpegRender,
  listPostMedia,
  listPostVideos,
} from "@/lib/studioApi";
import { errorMessage } from "@/lib/api";
import VideoTimelineEditor from "@/components/studio/VideoTimelineEditor";

const KonvaImageEditor = dynamic(
  () => import("@/components/studio/KonvaImageEditor"),
  {
    ssr: false,
    loading: () => (
      <div className="ds-panel p-10 text-center text-xs">
        Loading Image Canvas...
      </div>
    ),
  },
);

export default function CreativeStudioPage() {
  const { workspaceId } = useParams();
  const searchParams = useSearchParams();
  const postId = searchParams.get("postId");

  const [tab, setTab] = useState("IMAGE");
  const [assets, setAssets] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [projectTitle, setProjectTitle] = useState(
    postId ? `Post #${postId} Creative` : "Untitled Design",
  );
  const [editorState, setEditorState] = useState(null);
  const [incomingOverlay, setIncomingOverlay] = useState(null);

  const [postMedia, setPostMedia] = useState([]);
  const [postVideos, setPostVideos] = useState([]);
  const [selectedImageUrl, setSelectedImageUrl] = useState("");
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadAssets = useCallback(async () => {
    try {
      const res = await listStudioAssets(workspaceId);
      setAssets(Array.isArray(res) ? res : res?.items || []);
    } catch {
      // Non-blocking
    }
  }, [workspaceId]);

  const loadProjects = useCallback(async () => {
    try {
      const res = await listStudioProjects(workspaceId);
      setProjects(Array.isArray(res) ? res : []);
    } catch {
      // Non-blocking
    }
  }, [workspaceId]);

  const loadPostMedia = useCallback(async () => {
    if (!workspaceId || !postId) return;
    setLoadingMedia(true);
    try {
      const [mediaList, videoList] = await Promise.all([
        listPostMedia(workspaceId, postId).catch(() => []),
        listPostVideos(workspaceId, postId).catch(() => []),
      ]);

      const list = Array.isArray(mediaList) ? mediaList : [];
      setPostMedia(list);
      const activeImg =
        list.find(
          (m) => m.isActive && m.mediaType !== "VIDEO" && m.publicUrl,
        ) || list.find((m) => m.mediaType !== "VIDEO" && m.publicUrl);
      if (activeImg?.publicUrl) {
        setSelectedImageUrl(activeImg.publicUrl);
      }

      setPostVideos(Array.isArray(videoList) ? videoList : []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingMedia(false);
    }
  }, [workspaceId, postId]);

  useEffect(() => {
    if (workspaceId) {
      loadAssets();
      loadProjects();
    }
  }, [workspaceId, loadAssets, loadProjects]);

  useEffect(() => {
    if (workspaceId && postId) {
      setProjectTitle(`Post #${postId} Creative`);
      loadPostMedia();
    }
  }, [workspaceId, postId, loadPostMedia]);

  const mergedAssets = useMemo(() => {
    const mediaAsAssets = [
      ...postMedia
        .filter((m) => m.publicUrl)
        .map((m) => ({
          id: `media-${m.id}`,
          name: `Post #${postId} Slide ${m.slideIndex || 1} (v${m.versionNo || 1})`,
          type: m.mediaType === "VIDEO" ? "VIDEO" : "IMAGE",
          publicUrl: m.publicUrl,
          url: m.publicUrl,
        })),
      ...postVideos
        .filter((v) => v.publicUrl)
        .map((v) => ({
          id: `video-${v.id}`,
          name: `Post #${postId} Video #${v.id}`,
          type: "VIDEO",
          publicUrl: v.publicUrl,
          url: v.publicUrl,
        })),
    ];
    return [...mediaAsAssets, ...assets];
  }, [postMedia, postVideos, assets, postId]);

  function startNewProject(bgUrl = "", customTitle = "") {
    setActiveProjectId(null);
    setProjectTitle(customTitle || `New Design ${projects.length + 1}`);
    setSelectedImageUrl(bgUrl);
    setEditorState({
      _ts: Date.now(),
      ratioId: "1:1",
      bgColor: "#FAF9F5",
      bgGradient: null,
      bgImageUrl: bgUrl,
      bgFit: "cover",
      overlayColor: "#000000",
      overlayOpacity: 0,
      filters: { brightness: 0, contrast: 0, blur: 0, grayscale: false },
      layers: [],
    });
    setTab("IMAGE");
    setNotice(
      bgUrl
        ? "Started a new project with your uploaded image."
        : "Started a fresh blank project.",
    );
  }

  function openSavedProject(proj) {
    setActiveProjectId(proj.id);
    setProjectTitle(proj.title || `Project #${proj.id}`);
    try {
      const parsed =
        typeof proj.projectJson === "string"
          ? JSON.parse(proj.projectJson)
          : proj.projectJson;
      setEditorState({ ...parsed, _ts: Date.now() });
      setSelectedImageUrl(parsed?.bgImageUrl || "");
      setTab("IMAGE");
      setNotice(`Loaded project "${proj.title}".`);
    } catch {
      setError("Could not parse saved project JSON.");
    }
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const type = file.type.startsWith("video/") ? "VIDEO" : "IMAGE";
      const uploaded = await uploadStudioAsset(workspaceId, file, type);
      await loadAssets();
      if (type === "IMAGE" && uploaded?.publicUrl) {
        // Immediately load uploaded image into a new project if canvas is blank/default
        if (!activeProjectId && !postId) {
          startNewProject(
            uploaded.publicUrl,
            file.name.replace(/\.[^.]+$/, ""),
          );
        } else {
          setNotice(
            `Uploaded "${file.name}". Use the Workspace Assets bar below to set it as background, add it as a layer, or start a new project.`,
          );
        }
      } else {
        setNotice(`Uploaded ${file.name} to workspace assets.`);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSaveProject(projectData, pngBlob) {
    setSaving(true);
    setError("");
    setNotice("");

    const dims = {
      "1:1": [1080, 1080],
      "4:5": [1080, 1350],
      "9:16": [1080, 1920],
      "16:9": [1920, 1080],
    }[projectData?.ratioId] || [1080, 1080];

    const payload = {
      postId: postId ? Number(postId) : null,
      editorType: tab === "VIDEO" ? "ELAH_VIDEO" : "KONVA_IMAGE",
      title:
        projectTitle.trim() ||
        (postId ? `Post #${postId} Creative` : `Studio Project ${Date.now()}`),
      width: dims[0],
      height: dims[1],
      projectJson:
        typeof projectData === "string"
          ? projectData
          : JSON.stringify(projectData),
    };

    try {
      // 1. Create or update the studio project
      const saved = activeProjectId
        ? await updateStudioProject(workspaceId, activeProjectId, payload)
        : await saveStudioProject(workspaceId, payload);

      setActiveProjectId(saved.id);

      // 2. Upload the rendered PNG so it updates exported_url AND replaces the active post image
      if (pngBlob) {
        await exportStudioProject(workspaceId, saved.id, pngBlob);
      }

      await Promise.all([
        loadProjects(),
        postId ? loadPostMedia() : Promise.resolve(),
      ]);

      setNotice(
        postId && pngBlob
          ? `Saved "${saved.title}" and updated Post #${postId}'s active image!`
          : `Saved project "${saved.title}"${pngBlob ? " with rendered image" : ""}.`,
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleRenderVideo(payload) {
    setError("");
    try {
      return await triggerFfmpegRender(workspaceId, {
        ...payload,
        postId: postId ? Number(postId) : null,
      });
    } catch (err) {
      setError(errorMessage(err));
      throw err;
    }
  }

  const imageItems = postMedia.filter(
    (m) => m.publicUrl && m.mediaType !== "VIDEO",
  );
  const videoItems = [
    ...postMedia.filter((m) => m.publicUrl && m.mediaType === "VIDEO"),
    ...postVideos.filter((v) => v.publicUrl),
  ];
  const uploadedImages = assets.filter(
    (a) =>
      a.publicUrl &&
      (a.assetType === "IMAGE" ||
        a.mimeType?.startsWith("image/") ||
        /\.(png|jpe?g|webp|gif)$/i.test(a.publicUrl)),
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Header */}
      <div className="ds-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl">GO Creative Studio</h1>
          <p className="text-xs sm:text-sm" style={{ color: "var(--muted)" }}>
            {postId
              ? `Editing creative for Post #${postId}`
              : "Create new designs, edit uploaded images, or render Reels."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => startNewProject("")}
            className="ds-btn text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> New Project
          </button>
          {postId && (
            <button
              type="button"
              onClick={loadPostMedia}
              className="ds-btn text-xs"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingMedia ? "animate-spin" : ""}`}
              />
              Refresh Media
            </button>
          )}
          <button
            type="button"
            onClick={() => setTab("IMAGE")}
            className={
              tab === "IMAGE"
                ? "ds-btn ds-btn-primary text-xs"
                : "ds-btn text-xs"
            }
          >
            <ImageIcon className="h-3.5 w-3.5" /> Image Studio
          </button>
          <button
            type="button"
            onClick={() => setTab("VIDEO")}
            className={
              tab === "VIDEO"
                ? "ds-btn ds-btn-primary text-xs"
                : "ds-btn text-xs"
            }
          >
            <Film className="h-3.5 w-3.5" /> Video Studio
          </button>
          <label className="ds-btn text-xs cursor-pointer">
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            <span>{uploading ? "Uploading..." : "Upload Asset"}</span>
            <input
              type="file"
              accept="image/*,video/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Active Project Title & Saved Projects Switcher */}
      <div className="ds-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1">
          <FolderOpen
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--muted)" }}
          />
          <input
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            placeholder="Project Title"
            className="ds-input text-xs font-medium max-w-xs"
          />
          <span className="text-[11px]" style={{ color: "var(--muted)" }}>
            {activeProjectId ? `Project #${activeProjectId}` : "Unsaved Draft"}
          </span>
        </div>

        {projects.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <span
              className="text-[11px] shrink-0"
              style={{ color: "var(--muted)" }}
            >
              Saved:
            </span>
            {projects.slice(0, 6).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => openSavedProject(p)}
                className={
                  activeProjectId === p.id
                    ? "ds-btn ds-btn-primary text-[11px] px-2.5 py-1 shrink-0"
                    : "ds-btn text-[11px] px-2.5 py-1 shrink-0"
                }
              >
                {p.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Generated Media Gallery for this Post */}
      {postId && (
        <div className="ds-panel p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              Generated Media for Post #{postId}
            </h2>
            <span className="text-xs" style={{ color: "var(--muted)" }}>
              {imageItems.length} image(s) · {videoItems.length} video(s)
            </span>
          </div>

          {loadingMedia ? (
            <div
              className="text-xs flex items-center gap-2 py-4"
              style={{ color: "var(--muted)" }}
            >
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading post
              media...
            </div>
          ) : imageItems.length === 0 && videoItems.length === 0 ? (
            <div
              className="ds-well p-4 text-xs"
              style={{ color: "var(--muted)" }}
            >
              No generated image or video found for Post #{postId} yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {imageItems.map((m) => {
                const isSelected = selectedImageUrl === m.publicUrl;
                return (
                  <div
                    key={m.id}
                    onClick={() => {
                      setSelectedImageUrl(m.publicUrl);
                      setTab("IMAGE");
                    }}
                    className="ds-well p-2 space-y-2 cursor-pointer transition"
                    style={{
                      borderColor: isSelected ? "var(--accent)" : undefined,
                    }}
                  >
                    <img
                      src={m.publicUrl}
                      alt={`Post ${postId} slide ${m.slideIndex || 1}`}
                      className="w-full h-40 object-cover rounded-lg"
                    />
                    <div className="flex items-center justify-between text-[11px]">
                      <span>
                        Slide {m.slideIndex || 1} · v{m.versionNo || 1}
                        {m.isActive ? " (Active)" : ""}
                      </span>
                      <a
                        href={m.publicUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 underline"
                        style={{ color: "var(--accent-text)" }}
                      >
                        Open <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                );
              })}

              {videoItems.map((v, idx) => (
                <div key={v.id || idx} className="ds-well p-2 space-y-2">
                  <video
                    src={v.publicUrl}
                    controls
                    className="w-full h-40 object-cover rounded-lg bg-black"
                  />
                  <div className="flex items-center justify-between text-[11px]">
                    <span>Video #{v.id || idx + 1}</span>
                    <a
                      href={v.publicUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 underline"
                      style={{ color: "var(--accent-text)" }}
                    >
                      Open <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Uploaded Workspace Assets Library (Add as BG, Extra Layer, or New Project) */}
      {uploadedImages.length > 0 && (
        <div className="ds-panel p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Workspace Uploaded Images</h2>
            <span className="text-xs" style={{ color: "var(--muted)" }}>
              Click to set as background, add as an extra layer, or start a new
              project
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {uploadedImages.map((a) => (
              <div key={a.id} className="ds-well p-2 space-y-2">
                <img
                  src={a.publicUrl}
                  alt={a.originalName || "Asset"}
                  className="w-full h-28 object-cover rounded-md"
                />
                <div className="text-[11px] truncate font-medium">
                  {a.originalName || `Asset #${a.id}`}
                </div>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedImageUrl(a.publicUrl);
                      setTab("IMAGE");
                    }}
                    className="ds-btn text-[10px] px-2 py-1 flex-1 justify-center"
                  >
                    Set BG
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIncomingOverlay({
                        id: Date.now(),
                        url: a.publicUrl,
                        name: a.originalName || "Extra Image",
                      });
                      setTab("IMAGE");
                    }}
                    className="ds-btn text-[10px] px-2 py-1 flex-1 justify-center"
                  >
                    <Layers className="h-3 w-3" /> + Layer
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      startNewProject(
                        a.publicUrl,
                        (a.originalName || "New Design").replace(
                          /\.[^.]+$/,
                          "",
                        ),
                      )
                    }
                    className="ds-btn ds-btn-primary text-[10px] px-2 py-1 w-full justify-center"
                  >
                    New Project
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {notice && (
        <div
          className="ds-well p-3 text-xs flex items-center gap-2"
          style={{ color: "var(--c-ok)" }}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div className="ds-well p-3 text-xs" style={{ color: "var(--c-err)" }}>
          {error}
        </div>
      )}

      {tab === "IMAGE" ? (
        <KonvaImageEditor
          initialImageUrl={selectedImageUrl}
          initialProjectState={editorState}
          incomingOverlay={incomingOverlay}
          saving={saving}
          onSaveProject={handleSaveProject}
        />
      ) : (
        <VideoTimelineEditor
          assets={mergedAssets}
          onRenderVideo={handleRenderVideo}
        />
      )}
    </div>
  );
}
