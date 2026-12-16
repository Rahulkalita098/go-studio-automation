"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Share2,
  Plus,
  Trash2,
  CheckCircle2,
  Loader2,
  X,
  KeyRound,
  ExternalLink,
} from "lucide-react";
import {
  listSocialConnections,
  createSocialConnection,
  deleteSocialConnection,
  getSocialOAuthUrl,
  getQuotaUsage,
} from "@/lib/automationApi";
import { errorMessage } from "@/lib/api";

const ALL_PLATFORMS = [
  { id: "FACEBOOK", label: "Facebook", placeholderId: "fb_page_101", placeholderName: "Brand Facebook Page" },
  { id: "INSTAGRAM", label: "Instagram", placeholderId: "ig_user_202", placeholderName: "@brandhandle" },
  { id: "WHATSAPP", label: "WhatsApp", placeholderId: "wa_phone_303", placeholderName: "Brand WhatsApp" },
  { id: "LINKEDIN", label: "LinkedIn", placeholderId: "urn:li:organization:404", placeholderName: "Brand LinkedIn" },
  { id: "X", label: "X (Twitter)", placeholderId: "x_user_505", placeholderName: "@brandhandle" },
  { id: "YOUTUBE", label: "YouTube", placeholderId: "yt_ch_606", placeholderName: "Brand Shorts" },
];

export default function SocialAccountsPage() {
  const { workspaceId } = useParams();
  const searchParams = useSearchParams();
  const [connections, setConnections] = useState([]);
  const [allowedPlatforms, setAllowedPlatforms] = useState([]);
  const [planTier, setPlanTier] = useState("");
  const [loading, setLoading] = useState(true);
  const [connectingPlatform, setConnectingPlatform] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    platform: "FACEBOOK",
    accountName: "",
    externalAccountId: "",
    accessToken: "",
    recipientPhone: "",
    privacyStatus: "public",
  });

  const visiblePlatforms = useMemo(() => {
    if (!allowedPlatforms.length) return [];
    return ALL_PLATFORMS.filter((p) => allowedPlatforms.includes(p.id));
  }, [allowedPlatforms]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [connData, quota] = await Promise.all([
        listSocialConnections(workspaceId),
        getQuotaUsage(workspaceId),
      ]);
      const allowed = quota?.allowedPlatforms || ["FACEBOOK"];
      setAllowedPlatforms(allowed);
      setPlanTier(quota?.planTier || "FREE");
      setConnections(
        (Array.isArray(connData) ? connData : connData?.items || []).filter(
          (c) => allowed.includes(c.platform)
        )
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    if (workspaceId) loadData();
  }, [workspaceId, loadData]);

  useEffect(() => {
    const connected = searchParams.get("connected");
    if (connected) {
      setNotice(`Successfully connected ${connected.toUpperCase()} via OAuth.`);
    }
  }, [searchParams]);

  function openConnectModal(platformId) {
    const fallback = visiblePlatforms[0]?.id || "FACEBOOK";
    const p = visiblePlatforms.find((x) => x.id === platformId)?.id || fallback;
    setForm({
      platform: p,
      accountName: "",
      externalAccountId: "",
      accessToken: "",
      recipientPhone: "",
      privacyStatus: "public",
    });
    setShowModal(true);
  }

  async function handleOAuthConnect(platformId) {
    setConnectingPlatform(platformId);
    setError("");
    setNotice("");
    try {
      const res = await getSocialOAuthUrl(workspaceId, platformId);
      if (res?.configured && res?.authorizeUrl) {
        window.location.href = res.authorizeUrl;
        return;
      }
      setNotice(
        `${platformId} OAuth Client ID is not configured in application-dev.yml yet. Connect manually below.`
      );
      openConnectModal(platformId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setConnectingPlatform("");
    }
  }

  async function handleConnect(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const metadata = {};
      if (form.platform === "WHATSAPP" && form.recipientPhone.trim()) {
        metadata.recipientPhone = form.recipientPhone.trim();
      }
      if (form.platform === "YOUTUBE") {
        metadata.privacyStatus = form.privacyStatus;
      }

      await createSocialConnection(workspaceId, {
        platform: form.platform,
        accountName: form.accountName.trim(),
        externalAccountId: form.externalAccountId.trim(),
        accessToken: form.accessToken.trim(),
        metadata: Object.keys(metadata).length ? metadata : undefined,
      });

      setShowModal(false);
      await loadData();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDisconnect(id) {
    setError("");
    try {
      await deleteSocialConnection(workspaceId, id);
      setConnections((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const activePlatformMeta =
    visiblePlatforms.find((p) => p.id === form.platform) ||
    visiblePlatforms[0] ||
    ALL_PLATFORMS[0];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="ds-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div
            className="inline-flex items-center gap-2 text-xs font-medium"
            style={{ color: "var(--accent-text)" }}
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>
              Plan: {planTier || "..."} · {visiblePlatforms.length} Allowed Channel
              {visiblePlatforms.length === 1 ? "" : "s"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl">Connected Channels</h1>
          <p className="text-xs sm:text-sm" style={{ color: "var(--muted)" }}>
            Only channels included in your active plan are shown here.{" "}
            <Link
              href={`/w/${workspaceId}/plans`}
              className="underline"
              style={{ color: "var(--accent-text)" }}
            >
              Manage plans
            </Link>
          </p>
        </div>

        {visiblePlatforms.length > 0 && (
          <button
            type="button"
            onClick={() => openConnectModal()}
            className="ds-btn ds-btn-primary text-xs shrink-0"
          >
            <Plus className="h-4 w-4" />
            Manual Token Connect
          </button>
        )}
      </div>

      {notice && (
        <div className="ds-well p-3.5 text-xs" style={{ color: "var(--c-ok)" }}>
          {notice}
        </div>
      )}

      {error && (
        <div className="ds-well p-3.5 text-xs" style={{ color: "var(--c-err)" }}>
          {error}
        </div>
      )}

      {/* Allowed platform strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {visiblePlatforms.map((p) => {
          const connected = connections.some((c) => c.platform === p.id);
          const isBusy = connectingPlatform === p.id;
          return (
            <button
              key={p.id}
              type="button"
              disabled={isBusy}
              onClick={() => handleOAuthConnect(p.id)}
              className="ds-sm p-3.5 text-left space-y-2 hover:opacity-90 transition-opacity"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">{p.label}</span>
                {isBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : connected ? (
                  <CheckCircle2
                    className="h-3.5 w-3.5"
                    style={{ color: "var(--c-ok)" }}
                  />
                ) : (
                  <ExternalLink className="h-3 w-3 opacity-60" />
                )}
              </div>
              <p
                className="text-[11px]"
                style={{ color: connected ? "var(--c-ok)" : "var(--muted)" }}
              >
                {connected ? "Connected" : "+ OAuth Connect"}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Connections List */}
      <div className="ds-panel p-5">
        <h2 className="text-lg mb-4">Active Workspace Accounts</h2>

        {loading ? (
          <div
            className="py-10 flex items-center justify-center gap-2 text-sm"
            style={{ color: "var(--muted)" }}
          >
            <Loader2 className="h-4 w-4 animate-spin" /> Loading connections...
          </div>
        ) : connections.length === 0 ? (
          <div className="ds-well p-8 text-center space-y-2">
            <p className="text-sm font-medium">No channels connected yet</p>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              Click an allowed platform above to connect via OAuth.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="ds-table">
              <thead>
                <tr>
                  <th>Platform</th>
                  <th>Account Name</th>
                  <th>External ID</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {connections.map((conn) => (
                  <tr key={conn.id}>
                    <td className="font-medium">{conn.platform}</td>
                    <td>{conn.accountName}</td>
                    <td
                      className="font-mono text-xs"
                      style={{ color: "var(--muted)" }}
                    >
                      {conn.externalAccountId}
                    </td>
                    <td>
                      <span className="pill" style={{ color: "var(--c-ok)" }}>
                        {conn.status || "CONNECTED"}
                      </span>
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => handleDisconnect(conn.id)}
                        className="ds-btn text-xs py-1.5 px-2.5"
                        style={{ color: "var(--c-err)" }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Disconnect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Manual Connect Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="ds-panel w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl">Connect Social Channel</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="ds-btn p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConnect} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                  Platform
                </label>
                <select
                  value={form.platform}
                  onChange={(e) => setForm({ ...form, platform: e.target.value })}
                  className="ds-input"
                >
                  {visiblePlatforms.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                  Account Name
                </label>
                <input
                  type="text"
                  required
                  value={form.accountName}
                  onChange={(e) => setForm({ ...form, accountName: e.target.value })}
                  placeholder={activePlatformMeta.placeholderName}
                  className="ds-input"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                  External Account / Page ID
                </label>
                <input
                  type="text"
                  required
                  value={form.externalAccountId}
                  onChange={(e) => setForm({ ...form, externalAccountId: e.target.value })}
                  placeholder={activePlatformMeta.placeholderId}
                  className="ds-input"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                    Access Token
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        accessToken: `mock_${form.platform.toLowerCase()}_token`,
                      })
                    }
                    className="text-[11px] underline inline-flex items-center gap-1"
                    style={{ color: "var(--accent-text)" }}
                  >
                    <KeyRound className="h-3 w-3" /> Use dev mock token
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={form.accessToken}
                  onChange={(e) => setForm({ ...form, accessToken: e.target.value })}
                  placeholder="Paste OAuth access token or mock_* for local testing"
                  className="ds-input"
                />
              </div>

              {form.platform === "WHATSAPP" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                    Recipient / Broadcast Phone (with country code)
                  </label>
                  <input
                    type="text"
                    value={form.recipientPhone}
                    onChange={(e) => setForm({ ...form, recipientPhone: e.target.value })}
                    placeholder="919876543210"
                    className="ds-input"
                  />
                </div>
              )}

              {form.platform === "YOUTUBE" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
                    Default Privacy
                  </label>
                  <select
                    value={form.privacyStatus}
                    onChange={(e) => setForm({ ...form, privacyStatus: e.target.value })}
                    className="ds-input"
                  >
                    <option value="public">Public</option>
                    <option value="unlisted">Unlisted</option>
                    <option value="private">Private</option>
                  </select>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="ds-btn text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="ds-btn ds-btn-primary text-xs"
                >
                  {saving ? "Connecting..." : "Save Connection"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
