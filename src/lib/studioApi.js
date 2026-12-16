import { http } from "./api";

export async function getBrandKit(workspaceId) {
  const { data } = await http.get(
    `/workspaces/${workspaceId}/studio/brand-kit`,
  );
  return data;
}

export async function listStudioAssets(workspaceId) {
  const { data } = await http.get(`/workspaces/${workspaceId}/studio/assets`);
  return data;
}

export async function uploadStudioAsset(
  workspaceId,
  file,
  assetType = "IMAGE",
) {
  const form = new FormData();
  form.append("file", file);
  form.append("assetType", assetType);
  const { data } = await http.post(
    `/workspaces/${workspaceId}/studio/assets/upload`,
    form,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return data;
}

export async function listStudioProjects(workspaceId) {
  const { data } = await http.get(`/workspaces/${workspaceId}/studio/projects`);
  return data;
}

export async function saveStudioProject(workspaceId, payload) {
  const { data } = await http.post(
    `/workspaces/${workspaceId}/studio/projects`,
    payload,
  );
  return data;
}

export async function updateStudioProject(workspaceId, projectId, payload) {
  const { data } = await http.put(
    `/workspaces/${workspaceId}/studio/projects/${projectId}`,
    payload,
  );
  return data;
}

export async function exportStudioProject(workspaceId, projectId, pngBlob) {
  const form = new FormData();
  form.append("file", pngBlob, `studio-export-${projectId}.png`);
  const { data } = await http.post(
    `/workspaces/${workspaceId}/studio/projects/${projectId}/export`,
    form,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return data;
}

export async function triggerFfmpegRender(workspaceId, payload) {
  const { data } = await http.post(
    `/workspaces/${workspaceId}/studio/render`,
    payload,
  );
  return data;
}

export async function listPostMedia(workspaceId, postId) {
  const { data } = await http.get(
    `/workspaces/${workspaceId}/posts/${postId}/media/history`,
  );
  return data;
}

export async function listPostVideos(workspaceId, postId) {
  const { data } = await http.get(
    `/workspaces/${workspaceId}/posts/${postId}/media/videos`,
  );
  return data;
}
