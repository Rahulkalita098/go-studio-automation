"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { CreditCard, Check, Loader2, CheckCircle2 } from "lucide-react";
import { getWorkspaceSubscription } from "@/lib/insightsApi";
import { assignWorkspacePlan } from "@/lib/automationApi";
import { errorMessage } from "@/lib/api";

const FALLBACK_PLANS = [
  {
    code: "FREE",
    name: "Starter Free",
    priceInr: 0,
    description: "For solo founders testing automated scheduling.",
    features: [
      "15 Posts / mo",
      "15 AI Images / mo",
      "2 AI Videos / mo",
      "2 Remakes per post",
    ],
  },
  {
    code: "PRO",
    name: "Pro Growth",
    priceInr: 2499,
    description: "For growing brands and boutique agencies.",
    features: [
      "60 Posts / mo",
      "60 AI Images / mo",
      "15 AI Videos / mo",
      "All Social Channels & Autopilot",
    ],
  },
  {
    code: "AGENCY",
    name: "Agency Scale",
    priceInr: 6999,
    description: "High-volume multi-channel publishing & priority generation.",
    features: [
      "250 Posts / mo",
      "250 AI Images / mo",
      "60 AI Videos / mo",
      "Full Multi-Channel Publishing",
    ],
  },
];

function normalizePlans(rawPlans) {
  if (!Array.isArray(rawPlans) || rawPlans.length === 0) {
    return FALLBACK_PLANS;
  }
  return rawPlans.map((p) => {
    const code = (p.code || p.planTier || "FREE").toUpperCase();
    const postLim = p.monthlyPostLimit ?? p.maxPostsPerMonth;
    const imgLim = p.monthlyImageLimit ?? p.maxImagesPerMonth;
    const vidLim = p.monthlyVideoLimit ?? p.maxVideosPerMonth;
    const remakes = p.maxRemakesPerPost;

    const features = [];
    if (typeof postLim === "number") features.push(`${postLim} Monthly Posts`);
    if (typeof imgLim === "number") features.push(`${imgLim} AI Images / mo`);
    if (typeof vidLim === "number") features.push(`${vidLim} AI Videos / mo`);
    if (typeof remakes === "number")
      features.push(`${remakes} AI Remakes / post`);
    if (Array.isArray(p.allowedPlatforms) && p.allowedPlatforms.length > 0) {
      features.push(`Channels: ${p.allowedPlatforms.join(", ")}`);
    }

    return {
      code,
      name: p.name || code,
      priceInr: p.priceInr ?? p.monthlyPriceInr ?? 0,
      description: p.description || p.desc || `Workspace ${code} tier`,
      features: features.length > 0 ? features : ["Standard workspace quotas"],
    };
  });
}

export default function SubscriptionPage() {
  const { workspaceId } = useParams();
  const wid = Number(workspaceId);
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [switchingCode, setSwitchingCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadSubscription = useCallback(async () => {
    if (!wid) return;
    setLoading(true);
    setError("");
    try {
      const data = await getWorkspaceSubscription(wid);
      setSub(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [wid]);

  useEffect(() => {
    loadSubscription();
  }, [loadSubscription]);

  async function handleSelectPlan(code) {
    setSwitchingCode(code);
    setError("");
    setNotice("");
    try {
      await assignWorkspacePlan(wid, code);
      setNotice(`Workspace plan updated to ${code}.`);
      await loadSubscription();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSwitchingCode("");
    }
  }

  if (loading && !sub) {
    return (
      <div
        className="ds-panel p-12 flex items-center justify-center gap-2 text-sm"
        style={{ color: "var(--muted)" }}
      >
        <Loader2 className="h-4 w-4 animate-spin" /> Loading plan &amp; quotas...
      </div>
    );
  }

  if (!sub) {
    return (
      <div className="ds-well p-4 text-xs" style={{ color: "var(--c-err)" }}>
        {error || "Could not load workspace plan."}
      </div>
    );
  }

  const usageRows = [
    { label: "Monthly Posts", ...(sub.usage?.posts || { used: 0, limit: 30 }) },
    { label: "AI Images", ...(sub.usage?.aiImages || { used: 0, limit: 30 }) },
    { label: "AI Videos", ...(sub.usage?.aiVideos || { used: 0, limit: 5 }) },
    {
      label: "Connected Social Channels",
      ...(sub.usage?.socialAccounts || { used: 0, limit: 6 }),
    },
    {
      label: "Team Members",
      ...(sub.usage?.teamMembers || { used: 1, limit: 5 }),
    },
  ];

  const plans = normalizePlans(sub.plans);

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-medium">Plan &amp; Quotas</h1>
            <span className="pill" style={{ color: "var(--c-ok)" }}>
              {sub.planName} • {sub.status}
            </span>
          </div>
          <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
            Monitor monthly AI &amp; publishing quotas and manage your workspace plan tier.
          </p>
        </div>
      </div>

      {notice && (
        <div
          className="ds-well p-3.5 text-xs flex items-center gap-2"
          style={{ color: "var(--c-ok)" }}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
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

      {/* Quota Usage Bars */}
      <section className="ds-panel p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-medium flex items-center gap-2">
            <CreditCard size={18} style={{ color: "var(--accent)" }} /> Current
            Plan Usage
          </h2>
          {sub.renewsAt && (
            <span className="text-xs" style={{ color: "var(--muted)" }}>
              Resets on {new Date(sub.renewsAt).toLocaleDateString()}
            </span>
          )}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {usageRows.map((u) => {
            const safeLimit = u.limit > 0 ? u.limit : 1;
            const pct = Math.min(100, Math.round((u.used / safeLimit) * 100));
            return (
              <div key={u.label} className="ds-well p-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span>{u.label}</span>
                  <span className="font-mono">
                    {u.used} / {u.limit}
                  </span>
                </div>
                <div
                  className="w-full h-2 rounded-full overflow-hidden"
                  style={{ background: "var(--border)" }}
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
        </div>

        {Array.isArray(sub.allowedPlatforms) &&
          sub.allowedPlatforms.length > 0 && (
            <div
              className="pt-3 border-t flex flex-wrap items-center gap-2"
              style={{ borderColor: "var(--border)" }}
            >
              <span className="text-xs" style={{ color: "var(--muted)" }}>
                Enabled channels:
              </span>
              {sub.allowedPlatforms.map((pl) => (
                <span key={pl} className="pill text-[10px]">
                  {pl}
                </span>
              ))}
            </div>
          )}
      </section>

      {/* Plan Tiers */}
      <div className="grid md:grid-cols-3 gap-5">
        {plans.map((plan) => {
          const isCurrent = plan.code === sub.planCode;
          const isSwitching = switchingCode === plan.code;
          return (
            <div
              key={plan.code}
              className="ds-panel p-6 flex flex-col justify-between gap-6"
              style={{
                borderColor: isCurrent ? "var(--accent)" : "var(--border)",
              }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">{plan.name}</h3>
                  {isCurrent && (
                    <span
                      className="pill"
                      style={{ color: "var(--accent-text)" }}
                    >
                      Current
                    </span>
                  )}
                </div>
                <div className="text-2xl font-bold">
                  {plan.priceInr > 0
                    ? `₹${plan.priceInr.toLocaleString()} / mo`
                    : "Free"}
                </div>
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  {plan.description}
                </p>
                <ul className="space-y-2 pt-2 text-xs">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check
                        size={14}
                        style={{ color: "var(--c-ok)" }}
                        className="shrink-0"
                      />{" "}
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent || switchingCode !== ""}
                onClick={() => handleSelectPlan(plan.code)}
                className={`ds-btn w-full justify-center ${isCurrent ? "" : "ds-btn-primary"}`}
              >
                {isSwitching ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : isCurrent ? (
                  "Active Plan"
                ) : (
                  "Switch to Plan"
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
