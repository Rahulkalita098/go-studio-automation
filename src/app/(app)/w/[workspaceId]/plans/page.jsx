"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import {
  SlidersHorizontal,
  Plus,
  Trash2,
  CheckCircle2,
  Loader2,
  Pencil,
  Save,
  X,
} from "lucide-react";
import {
  listPlanDefinitions,
  savePlanDefinition,
  deletePlanDefinition,
  getQuotaUsage,
  assignWorkspacePlan,
} from "@/lib/automationApi";
import { errorMessage } from "@/lib/api";

const ALL_PLATFORMS = [
  "FACEBOOK",
  "INSTAGRAM",
  "WHATSAPP",
  "LINKEDIN",
  "X",
  "YOUTUBE",
];

const EMPTY_FORM = {
  code: "",
  name: "",
  priceInr: 0,
  description: "",
  allowedPlatforms: ["FACEBOOK"],
  imageLimit: 5,
  carouselLimit: 5,
  textLimit: 3,
  videoLimit: 2,
  maxRemakesPerPost: 2,
  customParams: [{ key: "", value: "" }],
};

export default function PlanBuilderPage() {
  const { workspaceId } = useParams();
  const [plans, setPlans] = useState([]);
  const [activeTier, setActiveTier] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingCode, setEditingCode] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [planList, quota] = await Promise.all([
        listPlanDefinitions(workspaceId),
        getQuotaUsage(workspaceId),
      ]);
      setPlans(Array.isArray(planList) ? planList : []);
      setActiveTier(quota?.planTier || "");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    if (workspaceId) loadAll();
  }, [workspaceId, loadAll]);

  function togglePlatform(p) {
    setForm((prev) => {
      const exists = prev.allowedPlatforms.includes(p);
      const next = exists
        ? prev.allowedPlatforms.filter((x) => x !== p)
        : [...prev.allowedPlatforms, p];
      return { ...prev, allowedPlatforms: next };
    });
  }

  function updateCustomParam(idx, field, val) {
    setForm((prev) => {
      const next = [...prev.customParams];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, customParams: next };
    });
  }

  function addCustomParam() {
    setForm((prev) => ({
      ...prev,
      customParams: [...prev.customParams, { key: "", value: "" }],
    }));
  }

  function removeCustomParam(idx) {
    setForm((prev) => ({
      ...prev,
      customParams: prev.customParams.filter((_, i) => i !== idx),
    }));
  }

  function startEdit(plan) {
    const entries = Object.entries(plan.extraLimits || {}).map(([k, v]) => ({
      key: k,
      value: String(v),
    }));
    setEditingCode(plan.code);
    setForm({
      code: plan.code,
      name: plan.name,
      priceInr: plan.priceInr ?? 0,
      description: plan.description || "",
      allowedPlatforms: plan.allowedPlatforms || ["FACEBOOK"],
      imageLimit: plan.imageLimit ?? 0,
      carouselLimit: plan.carouselLimit ?? 0,
      textLimit: plan.textLimit ?? 0,
      videoLimit: plan.videoLimit ?? 0,
      maxRemakesPerPost: plan.maxRemakesPerPost ?? 2,
      customParams: entries.length ? entries : [{ key: "", value: "" }],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingCode(null);
    setForm(EMPTY_FORM);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (form.allowedPlatforms.length === 0) {
      setError("Select at least one social platform.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const extraLimits = {};
      for (const row of form.customParams) {
        const k = row.key.trim();
        if (!k) continue;
        const v = row.value.trim();
        if (v === "true") extraLimits[k] = true;
        else if (v === "false") extraLimits[k] = false;
        else if (v !== "" && !Number.isNaN(Number(v))) extraLimits[k] = Number(v);
        else extraLimits[k] = v;
      }

      await savePlanDefinition(workspaceId, {
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        priceInr: Number(form.priceInr) || 0,
        description: form.description.trim(),
        allowedPlatforms: form.allowedPlatforms,
        imageLimit: Number(form.imageLimit) || 0,
        carouselLimit: Number(form.carouselLimit) || 0,
        textLimit: Number(form.textLimit) || 0,
        videoLimit: Number(form.videoLimit) || 0,
        maxRemakesPerPost: Number(form.maxRemakesPerPost) || 0,
        extraLimits,
      });

      setNotice(`Plan "${form.name}" saved and synced.`);
      resetForm();
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleApplyToWorkspace(code) {
    setError("");
    setNotice("");
    try {
      await assignWorkspacePlan(workspaceId, code);
      setActiveTier(code);
      setNotice(`Workspace switched to ${code}. Allowed channels & quotas updated.`);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleDelete(code) {
    setError("");
    setNotice("");
    try {
      await deletePlanDefinition(workspaceId, code);
      setNotice(`Plan ${code} deleted.`);
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const totalPosts =
    (Number(form.imageLimit) || 0) +
    (Number(form.carouselLimit) || 0) +
    (Number(form.textLimit) || 0) +
    (Number(form.videoLimit) || 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="ds-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div
            className="inline-flex items-center gap-2 text-xs font-medium"
            style={{ color: "var(--accent-text)" }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Dynamic Pricing & Entitlements</span>
          </div>
          <h1 className="text-2xl sm:text-3xl">Plan Builder</h1>
          <p className="text-xs sm:text-sm" style={{ color: "var(--muted)" }}>
            Define custom plans with exact social channels, per-type monthly post
            quotas, per-post remake limits, and unlimited custom parameters.
          </p>
        </div>

        {activeTier && (
          <div className="ds-well px-4 py-2 text-xs">
            Active Workspace Plan:{" "}
            <strong style={{ color: "var(--accent-text)" }}>{activeTier}</strong>
          </div>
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

      {/* Create / Edit Plan Form */}
      <form onSubmit={handleSave} className="ds-panel p-5 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">
            {editingCode ? `Edit Plan: ${editingCode}` : "Create New Plan"}
          </h2>
          {editingCode && (
            <button type="button" onClick={resetForm} className="ds-btn text-xs">
              <X className="h-3.5 w-3.5" /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
              Plan Code *
            </label>
            <input
              required
              disabled={Boolean(editingCode)}
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="e.g. FB_STARTER"
              className="ds-input font-mono uppercase"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
              Display Name *
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Facebook Starter"
              className="ds-input"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
              Price (₹ / month)
            </label>
            <input
              type="number"
              min={0}
              value={form.priceInr}
              onChange={(e) => setForm({ ...form, priceInr: e.target.value })}
              className="ds-input"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
            Description
          </label>
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Short summary of what this plan includes..."
            className="ds-input"
          />
        </div>

        {/* Allowed Platforms */}
        <div className="space-y-2">
          <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
            Allowed Social Channels (disallowed channels are hidden everywhere)
          </label>
          <div className="flex flex-wrap gap-2">
            {ALL_PLATFORMS.map((p) => {
              const checked = form.allowedPlatforms.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                    checked ? "ds-btn-primary" : ""
                  }`}
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  {checked ? "✓ " : "+ "}
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        {/* Monthly Quotas & Remake Limit */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
              Images / mo
            </label>
            <input
              type="number"
              min={0}
              value={form.imageLimit}
              onChange={(e) => setForm({ ...form, imageLimit: e.target.value })}
              className="ds-input"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
              Carousels / mo
            </label>
            <input
              type="number"
              min={0}
              value={form.carouselLimit}
              onChange={(e) => setForm({ ...form, carouselLimit: e.target.value })}
              className="ds-input"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
              Text Posts / mo
            </label>
            <input
              type="number"
              min={0}
              value={form.textLimit}
              onChange={(e) => setForm({ ...form, textLimit: e.target.value })}
              className="ds-input"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
              Videos / mo
            </label>
            <input
              type="number"
              min={0}
              value={form.videoLimit}
              onChange={(e) => setForm({ ...form, videoLimit: e.target.value })}
              className="ds-input"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
              Max Remakes / post
            </label>
            <input
              type="number"
              min={0}
              value={form.maxRemakesPerPost}
              onChange={(e) =>
                setForm({ ...form, maxRemakesPerPost: e.target.value })
              }
              className="ds-input"
            />
          </div>
        </div>

        <p className="text-xs" style={{ color: "var(--muted)" }}>
          Total Monthly Posts Cap: <strong>{totalPosts}</strong> ({form.imageLimit}{" "}
          images + {form.carouselLimit} carousels + {form.textLimit} text +{" "}
          {form.videoLimit} videos)
        </p>

        {/* Unlimited Custom Parameters */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>
              Custom Plan Parameters (unlimited key-value rules, e.g.{" "}
              <code>maxWorkspaces</code>, <code>priorityQueue</code>,{" "}
              <code>watermark</code>)
            </label>
            <button
              type="button"
              onClick={addCustomParam}
              className="ds-btn text-xs py-1 px-2.5"
            >
              <Plus className="h-3.5 w-3.5" /> Add Parameter
            </button>
          </div>
          <div className="space-y-2">
            {form.customParams.map((row, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  value={row.key}
                  onChange={(e) => updateCustomParam(idx, "key", e.target.value)}
                  placeholder="Parameter key (e.g. maxWorkspaces)"
                  className="ds-input font-mono text-xs"
                />
                <input
                  value={row.value}
                  onChange={(e) => updateCustomParam(idx, "value", e.target.value)}
                  placeholder="Value (number, true/false, or text)"
                  className="ds-input text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeCustomParam(idx)}
                  className="ds-btn p-2"
                  style={{ color: "var(--c-err)" }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="ds-btn ds-btn-primary text-xs"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : editingCode ? "Update Plan" : "Create Plan"}
          </button>
        </div>
      </form>

      {/* Existing Plans List */}
      <div className="ds-panel p-5 space-y-4">
        <h2 className="text-lg font-medium">Configured Plans ({plans.length})</h2>
        {loading ? (
          <div className="py-8 flex justify-center gap-2 text-xs" style={{ color: "var(--muted)" }}>
            <Loader2 className="h-4 w-4 animate-spin" /> Loading plans...
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {plans.map((p) => {
              const isCurrent = p.code === activeTier;
              return (
                <div
                  key={p.code}
                  className="ds-well p-4 flex flex-col justify-between gap-4"
                  style={{
                    borderColor: isCurrent ? "var(--accent)" : "var(--border)",
                  }}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono" style={{ color: "var(--muted)" }}>
                          {p.code}
                        </span>
                        <h3 className="text-base font-semibold">{p.name}</h3>
                      </div>
                      <span className="text-sm font-semibold">₹{p.priceInr}/mo</span>
                    </div>

                    {p.description && (
                      <p className="text-xs" style={{ color: "var(--muted)" }}>
                        {p.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1">
                      {(p.allowedPlatforms || []).map((pl) => (
                        <span key={pl} className="pill text-[10px]">
                          {pl}
                        </span>
                      ))}
                    </div>

                    <div className="text-xs space-y-1 pt-1" style={{ color: "var(--muted)" }}>
                      <div>
                        Total Posts: <strong>{p.totalPostLimit}</strong> ({p.imageLimit} img ·{" "}
                        {p.carouselLimit} car · {p.textLimit} txt · {p.videoLimit} vid)
                      </div>
                      <div>
                        Max Remakes / Post: <strong>{p.maxRemakesPerPost}</strong>
                      </div>
                      {p.extraLimits && Object.keys(p.extraLimits).length > 0 && (
                        <div className="pt-1 flex flex-wrap gap-1">
                          {Object.entries(p.extraLimits).map(([k, v]) => (
                            <span key={k} className="pill text-[10px]">
                              {k}: {String(v)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
                    {isCurrent ? (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-medium"
                        style={{ color: "var(--c-ok)" }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Active
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleApplyToWorkspace(p.code)}
                        className="ds-btn ds-btn-primary text-xs py-1 px-2.5"
                      >
                        Apply Here
                      </button>
                    )}

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(p)}
                        className="ds-btn p-1.5"
                        title="Edit plan"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {p.code !== "FREE" && (
                        <button
                          type="button"
                          onClick={() => handleDelete(p.code)}
                          className="ds-btn p-1.5"
                          style={{ color: "var(--c-err)" }}
                          title="Delete plan"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
