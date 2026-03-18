import { useState } from "react";
import { useFlowStore, PROJECT_COLORS } from "../store/useFlowStore";
import { playAbandon } from "../lib/sounds";

type View = "timer" | "history" | "stats" | "settings";

interface SidebarProps {
  activeView: View;
  setView: (v: View) => void;
  activeProjectId: string | null;
  setActiveProjectId: (id: string | null) => void;
}

export function Sidebar({ activeView, setView, activeProjectId, setActiveProjectId }: SidebarProps) {
  const { projects, addProject, deleteProject, settings } = useFlowStore();
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(PROJECT_COLORS[0]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleAdd = () => {
    if (!newName.trim()) return;
    addProject(newName.trim(), newColor);
    setNewName("");
    setNewColor(PROJECT_COLORS[0]);
    setAdding(false);
  };

  const handleDeleteConfirm = (id: string) => {
    playAbandon(settings.soundEnabled ? settings.soundVolume : 0);
    deleteProject(id);
    if (activeProjectId === id) setActiveProjectId(null);
    setDeletingId(null);
  };

  const navItems: { id: View; label: string; icon: string }[] = [
    { id: "timer",    label: "Focus",    icon: "⏱" },
    { id: "history",  label: "History",  icon: "📋" },
    { id: "stats",    label: "Stats",    icon: "📊" },
    { id: "settings", label: "Settings", icon: "⚙" },
  ];

  return (
    <aside
      className="flex flex-col w-52 shrink-0 h-full"
      style={{ borderRight: "1px solid var(--border)", background: "var(--surface)" }}
    >
      <div className="px-5 pt-5 pb-4">
        <h1 className="font-display text-xl" style={{ color: "var(--accent)" }}>Flowmodoro</h1>
        <p className="text-xs mt-0.5" style={{ color: "var(--text-dim)" }}>deep work, tracked</p>
      </div>

      <nav className="px-2 mb-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all"
            style={{
              background: activeView === item.id ? "var(--surface-3)" : "transparent",
              color: activeView === item.id ? "var(--text)" : "var(--text-muted)",
            }}
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mx-4 mb-3" style={{ height: 1, background: "var(--border)" }} />

      <div className="px-4 mb-2 flex items-center justify-between">
        <span className="text-xs font-mono tracking-widest uppercase" style={{ color: "var(--text-dim)" }}>
          Projects
        </span>
        <button
          onClick={() => { setAdding(true); setDeletingId(null); }}
          className="text-lg leading-none transition-opacity hover:opacity-70"
          style={{ color: "var(--text-muted)" }}
        >+</button>
      </div>

      <div className="flex-1 px-2 scrollable">
        {projects.length === 0 && !adding && (
          <p className="text-xs px-3 py-2" style={{ color: "var(--text-dim)" }}>
            No projects yet
          </p>
        )}

        {projects.map((p) => {
          const isDeleting = deletingId === p.id;
          const isActive = activeProjectId === p.id;

          return (
            <div
              key={p.id}
              className="mb-0.5 rounded-lg overflow-hidden transition-all"
              style={{
                background: isActive ? "var(--surface-3)" : "transparent",
                border: isDeleting ? "1px solid var(--danger)" : "1px solid transparent",
              }}
            >
              {!isDeleting ? (
                // Normal row
                <div className="flex items-center group">
                  <button
                    onClick={() => setActiveProjectId(isActive ? null : p.id)}
                    className="flex-1 flex items-center gap-2.5 px-3 py-1.5 text-sm"
                    style={{ color: isActive ? "var(--text)" : "var(--text-muted)" }}
                  >
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
                    <span className="truncate">{p.name}</span>
                  </button>
                  <button
                    onClick={() => setDeletingId(p.id)}
                    className="opacity-0 group-hover:opacity-100 px-2 py-1.5 text-xs transition-all"
                    style={{ color: "var(--text-dim)" }}
                    title="Delete project"
                  >
                    ···
                  </button>
                </div>
              ) : (
                // Delete confirmation row
                <div className="flex items-center px-2 py-1.5 gap-1.5 fade-in">
                  <span
                    className="w-2 h-2 rounded-full shrink-0 ml-1"
                    style={{ background: p.color }}
                  />
                  <span
                    className="flex-1 text-xs truncate"
                    style={{ color: "var(--danger)" }}
                  >
                    Delete "{p.name}"?
                  </span>
                  <button
                    onClick={() => handleDeleteConfirm(p.id)}
                    className="px-2 py-0.5 rounded text-xs font-medium transition-opacity hover:opacity-80"
                    style={{ background: "var(--danger)", color: "#fff" }}
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setDeletingId(null)}
                    className="px-2 py-0.5 rounded text-xs transition-opacity hover:opacity-80"
                    style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {adding && (
          <div
            className="mt-2 p-3 rounded-lg fade-in"
            style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
          >
            <input
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAdd();
                if (e.key === "Escape") setAdding(false);
              }}
              placeholder="Project name"
              className="w-full bg-transparent text-sm outline-none mb-2"
              style={{ color: "var(--text)" }}
            />
            <div className="flex flex-wrap gap-1.5 mb-2">
              {PROJECT_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setNewColor(c)}
                  className="w-4 h-4 rounded-full transition-transform hover:scale-110"
                  style={{
                    background: c,
                    outline: newColor === c ? `2px solid ${c}` : "none",
                    outlineOffset: 2,
                  }}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                className="flex-1 text-xs py-1 rounded font-medium transition-opacity hover:opacity-80"
                style={{ background: "var(--accent)", color: "#000" }}
              >Add</button>
              <button
                onClick={() => setAdding(false)}
                className="flex-1 text-xs py-1 rounded transition-opacity hover:opacity-80"
                style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
              >Cancel</button>
            </div>
          </div>
        )}
      </div>

      <TodayFooter />
    </aside>
  );
}

function TodayFooter() {
  const { sessions } = useFlowStore();
  const today = new Date().toDateString();
  const todaySeconds = sessions
    .filter((s) => new Date(s.startedAt).toDateString() === today && !s.abandoned)
    .reduce((sum, s) => sum + s.actualFocusSeconds, 0);
  const h = Math.floor(todaySeconds / 3600);
  const m = Math.floor((todaySeconds % 3600) / 60);
  return (
    <div className="px-5 py-4" style={{ borderTop: "1px solid var(--border)" }}>
      <p className="text-xs" style={{ color: "var(--text-dim)" }}>Today</p>
      <p className="font-mono text-base font-medium" style={{ color: "var(--accent)" }}>
        {h > 0 ? `${h}h ${m}m` : `${m}m`} focused
      </p>
    </div>
  );
}
