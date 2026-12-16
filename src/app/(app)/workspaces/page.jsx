"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, Plus } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ui/Toast";
import EmptyState from "@/components/ui/EmptyState";
import WorkspaceOnboardingModal from "@/components/workspace/WorkspaceOnboardingModal";

export default function WorkspacesPage() {
  const { workspaces, activeId, loading, refresh, setActiveId } = useWorkspace();
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);

  const openWs = (id) => {
    setActiveId(id);
    router.push(`/w/${id}/calendar`);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-2xl font-medium">Workspaces</h1>
        <button className="ds-btn ds-btn-primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> New workspace
        </button>
      </div>

      {loading ? (
        <span className="loading loading-spinner loading-lg" aria-label="Loading" />
      ) : workspaces.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No workspaces yet"
          text="Create a workspace for each business or client you manage."
          action={
            <button
              className="ds-btn ds-btn-primary"
              onClick={() => setOpen(true)}
            >
              Create workspace
            </button>
          }
        />
      ) : (
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {workspaces.map((w) => (
            <li key={w.id} className="ds-panel p-6 flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <span
                  className="ds-well grid place-items-center w-11 h-11 shrink-0"
                  style={{ color: "var(--accent)" }}
                >
                  <Briefcase size={20} />
                </span>
                <div className="min-w-0">
                  <h2 className="font-medium truncate">{w.name}</h2>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    {w.timezone}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <span className="pill">{w.role}</span>
                {w.id === activeId ? (
                  <button
                    className="ds-btn"
                    onClick={() => openWs(w.id)}
                    style={{ color: "var(--c-ok)" }}
                  >
                    Open Calendar
                  </button>
                ) : (
                  <button className="ds-btn" onClick={() => openWs(w.id)}>
                    Open
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <WorkspaceOnboardingModal
        open={open}
        firstLogin={workspaces.length === 0}
        onClose={() => setOpen(false)}
        onSuccess={async (created, msg) => {
          await refresh();
          setActiveId(created.id);
          if (toast) toast(msg);
        }}
      />
    </div>
  );
}
