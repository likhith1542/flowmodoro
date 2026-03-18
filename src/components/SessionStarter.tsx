import { useState } from "react";
import { useFlowStore } from "../store/useFlowStore";

interface Props {
  defaultProjectId: string | null;
}

export function SessionStarter({ defaultProjectId }: Props) {
  const { projects, settings, startSession } = useFlowStore();
  const [projectId, setProjectId] = useState(defaultProjectId ?? projects[0]?.id ?? "");
  const [label, setLabel] = useState("");
  const [focusNote, setFocusNote] = useState("");
  const [plannedPomodoros, setPlannedPomodoros] = useState(4);

  const canStart = projectId && label.trim();

  const handleStart = () => {
    if (!canStart) return;
    startSession({ projectId, label: label.trim(), focusNote: focusNote.trim(), plannedPomodoros });
  };

  const totalMinutes = plannedPomodoros * settings.workDuration
    + (plannedPomodoros - 1) * settings.shortBreak;

  if (projects.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3" style={{ color: "var(--text-muted)" }}>
        <span className="text-4xl">🌱</span>
        <p className="text-sm">Create a project first to start focusing</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-12 fade-in">
      <div className="w-full max-w-md">
        <h2 className="font-display text-3xl mb-1" style={{ color: "var(--text)" }}>
          New Session
        </h2>
        <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>
          What are you working on?
        </p>

        {/* Project selector */}
        <div className="mb-4">
          <label className="block text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "var(--text-dim)" }}>
            Project
          </label>
          <div className="flex flex-wrap gap-2">
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => setProjectId(p.id)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-all"
                style={{
                  background: projectId === p.id ? p.color + "22" : "var(--surface-2)",
                  border: `1px solid ${projectId === p.id ? p.color : "var(--border)"}`,
                  color: projectId === p.id ? p.color : "var(--text-muted)",
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: p.color }} />
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Session label */}
        <div className="mb-4">
          <label className="block text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "var(--text-dim)" }}>
            Task
          </label>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && canStart) handleStart(); }}
            placeholder="What do you want to finish?"
            className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
            style={{
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              color: "var(--text)",
            }}
            onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
            onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
          />
        </div>

        {/* Focus note */}
        <div className="mb-6">
          <label className="block text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "var(--text-dim)" }}>
            Focus Note <span style={{ color: "var(--text-dim)" }}>(optional — shown mid-session)</span>
          </label>
          <input
            value={focusNote}
            onChange={(e) => setFocusNote(e.target.value)}
            placeholder="e.g. Stay off Slack, no tabs"
            className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
            style={{
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              color: "var(--text)",
            }}
            onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
            onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
          />
        </div>

        {/* Pomodoro count */}
        <div className="mb-8">
          <label className="block text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "var(--text-dim)" }}>
            Pomodoros — {plannedPomodoros} sessions · ~{totalMinutes} min
          </label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5, 6, 8].map((n) => (
              <button
                key={n}
                onClick={() => setPlannedPomodoros(n)}
                className="w-9 h-9 rounded-lg text-sm font-mono font-medium transition-all"
                style={{
                  background: plannedPomodoros === n ? "var(--accent)" : "var(--surface-2)",
                  color: plannedPomodoros === n ? "#000" : "var(--text-muted)",
                  border: `1px solid ${plannedPomodoros === n ? "var(--accent)" : "var(--border)"}`,
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleStart}
          disabled={!canStart}
          className="w-full py-4 rounded-xl font-medium text-sm transition-all"
          style={{
            background: canStart ? "var(--accent)" : "var(--surface-3)",
            color: canStart ? "#000" : "var(--text-dim)",
            cursor: canStart ? "pointer" : "not-allowed",
          }}
        >
          Start Focusing →
        </button>
      </div>
    </div>
  );
}
