import { http } from "./api";

// ---- 1. Autonomous Agent Chat ----
export async function sendAgentMessage(
  workspaceId,
  { message, conversationId = null },
) {
  const { data } = await http.post(`/workspaces/${workspaceId}/agent/chat`, {
    message,
    conversationId,
  });
  return data;
}

// ---- 2. Weekly Autopilot & Quotas / Dynamic Plans ----
export async function getAutopilotConfig(workspaceId) {
  const { data } = await http.get(`/workspaces/${workspaceId}/autopilot`);
  return data;
}

export async function updateAutopilotConfig(workspaceId, payload) {
  const { data } = await http.put(
    `/workspaces/${workspaceId}/autopilot`,
    payload,
  );
  return data;
}

export async function triggerAutopilotNow(workspaceId) {
  const { data } = await http.post(`/workspaces/${workspaceId}/autopilot/run`);
  return data;
}

export async function getQuotaUsage(workspaceId) {
  const { data } = await http.get(`/workspaces/${workspaceId}/quota`);
  return data;
}

export async function assignWorkspacePlan(workspaceId, planTier) {
  const { data } = await http.put(`/workspaces/${workspaceId}/quota/plan`, {
    planTier,
  });
  return data;
}

export async function listPlanDefinitions(workspaceId) {
  const { data } = await http.get(`/workspaces/${workspaceId}/quota/plans`);
  return data;
}

export async function savePlanDefinition(workspaceId, payload) {
  const { data } = await http.post(
    `/workspaces/${workspaceId}/quota/plans`,
    payload,
  );
  return data;
}

export async function deletePlanDefinition(workspaceId, code) {
  const { data } = await http.delete(
    `/workspaces/${workspaceId}/quota/plans/${encodeURIComponent(code)}`,
  );
  return data;
}

// ---- 3. Approval Queue & Posts ----
export async function getWorkspacePosts(workspaceId, status = null) {
  const params = status ? { status } : undefined;
  const { data } = await http.get(`/workspaces/${workspaceId}/posts`, {
    params,
  });
  return data;
}

export async function approvePost(workspaceId, postId) {
  const { data } = await http.post(
    `/workspaces/${workspaceId}/posts/${postId}/approve`,
  );
  return data;
}

export async function rejectPost(workspaceId, postId, feedback) {
  const { data } = await http.post(
    `/workspaces/${workspaceId}/posts/${postId}/reject`,
    {
      feedback,
    },
  );
  return data;
}

// ---- 4. Social Connections & Publishing ----
export async function getSocialOAuthUrl(workspaceId, platform) {
  const { data } = await http.get(
    `/workspaces/${workspaceId}/social/oauth/${platform}/authorize-url`,
  );
  return data;
}

export async function exchangeSocialOAuthCode(workspaceId, platform, payload) {
  const { data } = await http.post(
    `/workspaces/${workspaceId}/social/oauth/${platform}/exchange`,
    payload,
  );
  return data;
}

export async function listSocialConnections(workspaceId) {
  const { data } = await http.get(
    `/workspaces/${workspaceId}/social/connections`,
  );
  return data;
}

export async function createSocialConnection(workspaceId, payload) {
  const { data } = await http.post(
    `/workspaces/${workspaceId}/social/connections`,
    payload,
  );
  return data;
}

export async function deleteSocialConnection(workspaceId, connectionId) {
  await http.delete(
    `/workspaces/${workspaceId}/social/connections/${connectionId}`,
  );
}

export async function publishPostToChannels(
  workspaceId,
  postId,
  {
    connectionIds,
    scheduledAt = null,
    captionOverride = null,
    mediaUrl = null,
    mediaType = null,
  },
) {
  const { data } = await http.post(
    `/workspaces/${workspaceId}/social/posts/${postId}/publish`,
    {
      connectionIds,
      scheduledAtIso: scheduledAt,
      captionOverride,
      mediaUrl,
      mediaType,
    },
  );
  return data;
}

// ---- 5. AI Calendar Versions (Generate, Compare, Select & Auto-Delete Others) ----
// ---- 5. AI Calendar Versions (Generate, Compare, Select & Auto-Delete Others) ----
export async function generateCalendarVersions(workspaceId, payload = {}) {
  const { data } = await http.post(
    `/workspaces/${workspaceId}/calendar-versions/generate`,
    payload,
  );
  return data;
}

export async function listCalendarDraftVersions(workspaceId) {
  const { data } = await http.get(
    `/workspaces/${workspaceId}/calendar-versions`,
  );
  return data;
}

export async function selectCalendarVersion(workspaceId, planId) {
  const { data } = await http.post(
    `/workspaces/${workspaceId}/calendar-versions/${planId}/select`,
  );
  return data;
}

export async function autoScheduleUnscheduled(
  workspaceId,
  { year = null, month = null } = {},
) {
  const params = {};
  if (year) params.year = year;
  if (month) params.month = month;
  const { data } = await http.post(
    `/workspaces/${workspaceId}/calendar-versions/auto-schedule-unscheduled`,
    null,
    { params },
  );
  return data;
}

// ---- 6. MySQL Background Generation Queue ----
export async function enqueuePostGeneration(
  workspaceId,
  postId,
  { isRemake = false, promptOverride = null } = {},
) {
  const { data } = await http.post(
    `/workspaces/${workspaceId}/generation-queue/posts/${postId}`,
    { isRemake, promptOverride },
  );
  return data;
}

export async function enqueueAllConceptPosts(
  workspaceId,
  { year = null, month = null } = {},
) {
  const params = {};
  if (year) params.year = year;
  if (month) params.month = month;
  const { data } = await http.post(
    `/workspaces/${workspaceId}/generation-queue/generate-all`,
    null,
    { params },
  );
  return data;
}

export async function listGenerationJobs(workspaceId) {
  const { data } = await http.get(
    `/workspaces/${workspaceId}/generation-queue`,
  );
  return data;
}

export async function listPublishJobs(workspaceId, postId = null) {
  const params = postId ? { postId } : undefined;
  const { data } = await http.get(
    `/workspaces/${workspaceId}/social/publish-jobs`,
    { params },
  );
  return data;
}
