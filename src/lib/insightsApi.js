// Workspace-scoped Analytics, Notifications, Team Members & Subscription API.
import { http, USE_MOCK, delay } from "./api";
import { getPosts } from "./contentApi";

const mockNotifications = [
  {
    id: 701,
    workspaceId: 1,
    type: "PUBLISHING_FAILURE",
    title: "Post failed to publish on Facebook",
    message:
      '"Flash Friday pastry bundle" failed after 3 attempts: OAuth token expired or missing permission.',
    read: false,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 702,
    workspaceId: 1,
    type: "TOKEN_EXPIRING",
    title: "Facebook Page token expiring in 5 days",
    message:
      'Reconnect "Brew & Bloom Page" in Social Accounts to avoid scheduled post interruptions.',
    read: false,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 703,
    workspaceId: 1,
    type: "APPROVAL_REQUEST",
    title: "Post submitted for approval",
    message: '"Weekend latte art & brewing workshop" is awaiting review.',
    read: true,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 704,
    workspaceId: 1,
    type: "PUBLISHING_SUCCESS",
    title: "Post published successfully",
    message: '"Autumn spiced cold brew wrap-up" went live on Facebook.',
    read: true,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];

const mockMembers = {
  1: [
    {
      id: 1,
      userId: 1,
      fullName: "Demo User",
      email: "demo@smp.dev",
      role: "OWNER",
      joinedAt: "2026-08-10T09:00:00Z",
    },
    {
      id: 2,
      userId: 2,
      fullName: "Ananya Sharma",
      email: "ananya@brewandbloom.example",
      role: "ADMIN",
      joinedAt: "2026-09-02T11:30:00Z",
    },
    {
      id: 3,
      userId: 3,
      fullName: "Rohan Das",
      email: "rohan@brewandbloom.example",
      role: "EDITOR",
      joinedAt: "2026-10-14T14:15:00Z",
    },
  ],
};

const mockSubscriptions = {
  1: {
    planCode: "PRO_AGENCY",
    planName: "Pro Growth",
    status: "ACTIVE",
    billingCycle: "MONTHLY",
    priceInr: 2499,
    renewsAt: new Date(Date.now() + 86400000 * 21).toISOString(),
    allowedPlatforms: ["FACEBOOK", "INSTAGRAM", "LINKEDIN", "X", "YOUTUBE"],
    maxRemakesPerPost: 2,
    usage: {
      posts: { used: 6, limit: 60 },
      aiImages: { used: 4, limit: 60 },
      aiVideos: { used: 1, limit: 15 },
      socialAccounts: { used: 2, limit: 15 },
      teamMembers: { used: 3, limit: 10 },
    },
    plans: [],
  },
};

// GET /workspaces/{wid}/analytics/summary (with safe fallback)
export async function getWorkspaceAnalytics(wid) {
  if (!USE_MOCK) {
    try {
      const { data } = await http.get(`/workspaces/${wid}/analytics/summary`);
      return data;
    } catch (err) {
      if (err?.response?.status === 404) {
        return {
          source: "empty",
          totals: {
            posts: 0,
            published: 0,
            scheduled: 0,
            failed: 0,
            pendingApproval: 0,
          },
          byStatus: {
            DRAFT: 0,
            PENDING_APPROVAL: 0,
            APPROVED: 0,
            SCHEDULED: 0,
            PUBLISHED: 0,
            FAILED: 0,
          },
          byPlatform: {},
          upcoming: [],
        };
      }
      throw err;
    }
  }
  await delay(300);
  const posts = await getPosts(wid);
  const byStatus = {
    DRAFT: 0,
    PENDING_APPROVAL: 0,
    APPROVED: 0,
    SCHEDULED: 0,
    PUBLISHED: 0,
    FAILED: 0,
  };
  for (const p of posts) byStatus[p.status] = (byStatus[p.status] || 0) + 1;
  return {
    source: "mock",
    totals: { posts: posts.length, ...byStatus },
    byStatus,
    upcoming: [],
  };
}

// GET /workspaces/{wid}/notifications
export async function getNotifications(wid) {
  if (!USE_MOCK)
    return (await http.get(`/workspaces/${wid}/notifications`)).data;
  await delay(200);
  return mockNotifications
    .filter((n) => n.workspaceId === wid)
    .map((n) => ({ ...n }));
}

// POST /workspaces/{wid}/notifications/{id}/read
export async function markNotificationRead(wid, id) {
  if (!USE_MOCK)
    return (await http.post(`/workspaces/${wid}/notifications/${id}/read`))
      .data;
  const item = mockNotifications.find(
    (n) => n.workspaceId === wid && n.id === id,
  );
  if (item) item.read = true;
}

// POST /workspaces/{wid}/notifications/read-all
export async function markAllNotificationsRead(wid) {
  if (!USE_MOCK)
    return (await http.post(`/workspaces/${wid}/notifications/read-all`)).data;
  mockNotifications.forEach((n) => {
    if (n.workspaceId === wid) n.read = true;
  });
}

// GET /workspaces/{wid}/members
export async function getWorkspaceMembers(wid) {
  if (!USE_MOCK) return (await http.get(`/workspaces/${wid}/members`)).data;
  await delay(200);
  return (
    mockMembers[wid] || [
      {
        id: 1,
        userId: 1,
        fullName: "Demo User",
        email: "demo@smp.dev",
        role: "OWNER",
        joinedAt: new Date().toISOString(),
      },
    ]
  ).map((m) => ({ ...m }));
}

// POST /workspaces/{wid}/members
export async function inviteWorkspaceMember(wid, { email, role }) {
  if (!USE_MOCK)
    return (await http.post(`/workspaces/${wid}/members`, { email, role }))
      .data;
  await delay(300);
  const list = (mockMembers[wid] ??= []);
  if (list.some((m) => m.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("User is already a member of this workspace.");
  }
  const member = {
    id: Date.now(),
    userId: Date.now(),
    fullName: email.split("@")[0],
    email: email.toLowerCase(),
    role,
    joinedAt: new Date().toISOString(),
  };
  list.push(member);
  return { ...member };
}

// PATCH /workspaces/{wid}/members/{memberId}
export async function updateMemberRole(wid, memberId, role) {
  if (!USE_MOCK)
    return (
      await http.patch(`/workspaces/${wid}/members/${memberId}`, { role })
    ).data;
  await delay(200);
  const member = (mockMembers[wid] || []).find((m) => m.id === memberId);
  if (member) member.role = role;
  return { ...member };
}

// Reads live workspace plan & quota usage from /workspaces/{wid}/quota & /quota/plans
export async function getWorkspaceSubscription(wid) {
  if (!USE_MOCK) {
    const [quotaRes, plansRes, connsRes, membersRes] = await Promise.allSettled([
      http.get(`/workspaces/${wid}/quota`),
      http.get(`/workspaces/${wid}/quota/plans`),
      http.get(`/workspaces/${wid}/social/connections`),
      http.get(`/workspaces/${wid}/members`),
    ]);

    const q = quotaRes.status === "fulfilled" ? quotaRes.value.data || {} : {};
    const plansRaw =
      plansRes.status === "fulfilled" && Array.isArray(plansRes.value.data)
        ? plansRes.value.data
        : [];
    const connsCount =
      connsRes.status === "fulfilled" && Array.isArray(connsRes.value.data)
        ? connsRes.value.data.length
        : 0;
    const membersCount =
      membersRes.status === "fulfilled" && Array.isArray(membersRes.value.data)
        ? membersRes.value.data.length
        : 1;

    const planCode = (q.planTier || q.planCode || "FREE").toUpperCase();
    const matchedPlan = plansRaw.find(
      (pl) => (pl.code || pl.planTier || "").toUpperCase() === planCode,
    );

    const postsLimit =
      q.monthlyPostLimit ??
      q.maxPostsPerMonth ??
      matchedPlan?.monthlyPostLimit ??
      matchedPlan?.maxPostsPerMonth ??
      30;
    const imagesLimit =
      q.monthlyImageLimit ??
      q.maxImagesPerMonth ??
      matchedPlan?.monthlyImageLimit ??
      matchedPlan?.maxImagesPerMonth ??
      30;
    const videosLimit =
      q.monthlyVideoLimit ??
      q.maxVideosPerMonth ??
      matchedPlan?.monthlyVideoLimit ??
      matchedPlan?.maxVideosPerMonth ??
      5;

    return {
      planCode,
      planName: matchedPlan?.name || q.planName || planCode,
      status: "ACTIVE",
      billingCycle: "MONTHLY",
      priceInr: matchedPlan?.priceInr ?? matchedPlan?.monthlyPriceInr ?? 0,
      renewsAt: q.periodEnd || q.renewsAt || null,
      allowedPlatforms:
        q.allowedPlatforms || matchedPlan?.allowedPlatforms || [],
      maxRemakesPerPost:
        q.maxRemakesPerPost ?? matchedPlan?.maxRemakesPerPost ?? 2,
      usage: {
        posts: { used: q.postsUsed ?? 0, limit: postsLimit },
        aiImages: { used: q.imagesUsed ?? 0, limit: imagesLimit },
        aiVideos: { used: q.videosUsed ?? 0, limit: videosLimit },
        socialAccounts: {
          used: connsCount,
          limit:
            q.maxSocialAccounts ??
            matchedPlan?.maxSocialAccounts ??
            Math.max(connsCount, 6),
        },
        teamMembers: {
          used: membersCount,
          limit:
            q.maxTeamMembers ??
            matchedPlan?.maxTeamMembers ??
            Math.max(membersCount, 5),
        },
      },
      plans: plansRaw,
    };
  }

  await delay(200);
  return structuredClone(
    mockSubscriptions[wid] || {
      planCode: "STARTER",
      planName: "Starter Free",
      status: "ACTIVE",
      billingCycle: "MONTHLY",
      priceInr: 0,
      renewsAt: null,
      allowedPlatforms: ["FACEBOOK", "INSTAGRAM"],
      maxRemakesPerPost: 2,
      usage: {
        posts: { used: 4, limit: 25 },
        aiImages: { used: 3, limit: 25 },
        aiVideos: { used: 0, limit: 5 },
        socialAccounts: { used: 1, limit: 3 },
        teamMembers: { used: 1, limit: 2 },
      },
      plans: [],
    },
  );
}
