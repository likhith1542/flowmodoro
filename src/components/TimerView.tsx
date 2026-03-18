import { invoke } from "@tauri-apps/api/core";
import { useFlowStore } from "../store/useFlowStore";
import { playAbandon, playSkip } from "../lib/sounds";

export function TimerView() {
  const { timer, sessions, projects, settings, pauseTimer, resumeTimer, skipPhase, abandonSession } = useFlowStore();

  const activeSession = sessions.find((s) => s.id === timer.activeSessionId);
  const project = projects.find((p) => p.id === activeSession?.projectId);

  const mins = String(Math.floor(timer.secondsLeft / 60)).padStart(2, "0");
  const secs = String(timer.secondsLeft % 60).padStart(2, "0");

  const phaseLabel = {
    work: "Focus",
    short_break: "Short Break",
    long_break: "Long Break",
    idle: "",
  }[timer.phase];

  const phaseColor = {
    work: "var(--work)",
    short_break: "var(--break)",
    long_break: "var(--long)",
    idle: "var(--text-muted)",
  }[timer.phase];

  const totalSeconds = timer.phase === "work"
    ? (activeSession?.workDurationSeconds ?? 25 * 60)
    : timer.phase === "short_break"
    ? (activeSession?.shortBreakSeconds ?? 5 * 60)
    : (activeSession?.longBreakSeconds ?? 15 * 60);

  const progress = 1 - timer.secondsLeft / totalSeconds;
  const circumference = 2 * Math.PI * 120;
  const vol = settings.soundEnabled ? settings.soundVolume : 0;

  const handleFloatMini = async () => {
    await invoke("open_mini_window");
    invoke("emit_timer_state", {
      secondsLeft: timer.secondsLeft,
      phase: timer.phase,
      isRunning: timer.isRunning,
      projectColor: project?.color ?? "#7A7A85",
    }).catch(() => {});
  };

  const handleSkip = () => {
    playSkip(vol);
    skipPhase();
  };

  const handleAbandon = () => {
    playAbandon(vol);
    abandonSession();
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-8 fade-in">
      {/* Project + session name */}
      <div className="text-center">
        {project && (
          <div className="flex items-center gap-2 justify-center mb-2">
            <span className="w-2 h-2 rounded-full" style={{ background: project.color }} />
            <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              {project.name}
            </span>
          </div>
        )}
        <h2 className="font-display text-xl" style={{ color: "var(--text)" }}>
          {activeSession?.label}
        </h2>
        {activeSession?.focusNote && (
          <p className="text-sm mt-1 italic" style={{ color: "var(--text-muted)" }}>
            {activeSession.focusNote}
          </p>
        )}
      </div>

      {/* Phase badge */}
      <div
        className="px-4 py-1 rounded-full text-xs font-mono uppercase tracking-widest"
        style={{ background: phaseColor + "22", color: phaseColor, border: `1px solid ${phaseColor}44` }}
      >
        {phaseLabel}
      </div>

      {/* Ring + timer */}
      <div className="relative flex items-center justify-center">
        <svg width="280" height="280" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="140" cy="140" r="120" fill="none" stroke="var(--surface-3)" strokeWidth="4" />
          <circle
            cx="140" cy="140" r="120"
            fill="none"
            stroke={phaseColor}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            style={{ transition: "stroke-dashoffset 0.9s linear", filter: `drop-shadow(0 0 8px ${phaseColor}66)` }}
          />
        </svg>

        <div className="absolute flex flex-col items-center">
          <span
            className="font-mono font-semibold select-none"
            style={{ fontSize: "3.5rem", color: "var(--text)", letterSpacing: "-0.04em", lineHeight: 1 }}
          >
            {mins}:{secs}
          </span>
          <div className="flex gap-1.5 mt-3">
            {Array.from({ length: activeSession?.plannedPomodoros ?? 4 }).map((_, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background: i < (activeSession?.completedPomodoros ?? 0)
                    ? "var(--accent)"
                    : i === (activeSession?.completedPomodoros ?? 0) && timer.phase === "work"
                    ? phaseColor
                    : "var(--surface-3)",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleAbandon}
          className="px-5 py-2.5 rounded-xl text-sm transition-all hover:opacity-80"
          style={{ background: "var(--surface-2)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
        >
          Abandon
        </button>

        <button
          onClick={timer.isRunning ? pauseTimer : resumeTimer}
          className="px-10 py-3 rounded-xl text-sm font-medium transition-all"
          style={{ background: "var(--accent)", color: "#000", boxShadow: `0 0 20px var(--accent)44` }}
        >
          {timer.isRunning ? "Pause" : "Resume"}
        </button>

        <button
          onClick={handleSkip}
          className="px-5 py-2.5 rounded-xl text-sm transition-all hover:opacity-80"
          style={{ background: "var(--surface-2)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
        >
          Skip →
        </button>
      </div>

      <button
        onClick={handleFloatMini}
        className="text-xs transition-opacity hover:opacity-70"
        style={{ color: "var(--text-dim)" }}
      >
        ⊞ Float mini timer
      </button>
    </div>
  );
}
