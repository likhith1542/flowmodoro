import { useFlowStore } from "../store/useFlowStore";
import { format, subDays, startOfDay, eachDayOfInterval } from "date-fns";

interface Props {
  filterProjectId: string | null;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function StatsView({ filterProjectId }: Props) {
  const { sessions, projects } = useFlowStore();

  const relevantSessions = sessions.filter(
    (s) => !s.abandoned && (!filterProjectId || s.projectId === filterProjectId)
  );

  // ── Heatmap data (last 105 days = 15 weeks) ─────────────────────────────
  const today = startOfDay(new Date());
  const startDate = subDays(today, 104);
  const days = eachDayOfInterval({ start: startDate, end: today });

  const focusByDay: Record<string, number> = {};
  for (const s of relevantSessions) {
    const key = format(new Date(s.startedAt), "yyyy-MM-dd");
    focusByDay[key] = (focusByDay[key] ?? 0) + s.actualFocusSeconds;
  }

  const maxSeconds = Math.max(...Object.values(focusByDay), 1);

  // Pad days so first column starts on Monday
  const firstDow = days[0].getDay(); // 0=Sun
  const padDays = firstDow === 0 ? 6 : firstDow - 1;
  const paddedDays: (Date | null)[] = [
    ...Array(padDays).fill(null),
    ...days,
  ];

  // Chunk into weeks (columns)
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < paddedDays.length; i += 7) {
    weeks.push(paddedDays.slice(i, i + 7));
  }

  // ── Per-project breakdown ────────────────────────────────────────────────
  const projectTotals = projects
    .map((p) => ({
      project: p,
      seconds: relevantSessions
        .filter((s) => s.projectId === p.id)
        .reduce((sum, s) => sum + s.actualFocusSeconds, 0),
    }))
    .filter((pt) => pt.seconds > 0)
    .sort((a, b) => b.seconds - a.seconds);

  const totalSeconds = relevantSessions.reduce((sum, s) => sum + s.actualFocusSeconds, 0);
  const totalPomodoros = relevantSessions.reduce((sum, s) => sum + s.completedPomodoros, 0);
  const totalSessions = relevantSessions.length;

  // ── This week ────────────────────────────────────────────────────────────
  const weekStart = subDays(today, 6);
  const weekSeconds = relevantSessions
    .filter((s) => new Date(s.startedAt) >= weekStart)
    .reduce((sum, s) => sum + s.actualFocusSeconds, 0);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-8 pt-7 pb-4 shrink-0">
        <h2 className="font-display text-2xl" style={{ color: "var(--text)" }}>Stats</h2>
      </div>

      <div className="flex-1 scrollable px-8 pb-8">

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { label: "Total Focus", value: formatDuration(totalSeconds) },
            { label: "This Week",   value: formatDuration(weekSeconds) },
            { label: "Pomodoros",   value: String(totalPomodoros) },
          ].map((card) => (
            <div
              key={card.label}
              className="px-4 py-4 rounded-xl"
              style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
            >
              <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "var(--text-dim)" }}>
                {card.label}
              </p>
              <p className="font-mono text-xl font-semibold" style={{ color: "var(--accent)" }}>
                {card.value}
              </p>
            </div>
          ))}
        </div>

        {/* Heatmap */}
        <div className="mb-8">
          <p className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "var(--text-dim)" }}>
            Focus Activity
          </p>
          <div className="flex gap-1">
            {/* Day labels */}
            <div className="flex flex-col gap-1 mr-1">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <span
                  key={i}
                  className="text-xs font-mono w-3 h-3 flex items-center justify-center"
                  style={{ color: "var(--text-dim)", fontSize: "9px" }}
                >
                  {d}
                </span>
              ))}
            </div>

            {/* Weeks */}
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {week.map((day, di) => {
                  if (!day) return <span key={di} className="w-3 h-3 rounded-sm" style={{ background: "transparent" }} />;
                  const key = format(day, "yyyy-MM-dd");
                  const secs = focusByDay[key] ?? 0;
                  const intensity = secs / maxSeconds;
                  const isToday_ = format(day, "yyyy-MM-dd") === format(today, "yyyy-MM-dd");

                  return (
                    <span
                      key={di}
                      className="w-3 h-3 rounded-sm transition-all"
                      title={`${format(day, "MMM d")} · ${secs > 0 ? formatDuration(secs) : "No focus"}`}
                      style={{
                        background: secs > 0
                          ? `rgba(232, 197, 71, ${0.15 + intensity * 0.85})`
                          : "var(--surface-3)",
                        outline: isToday_ ? "1px solid var(--accent)" : "none",
                        outlineOffset: "1px",
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs" style={{ color: "var(--text-dim)" }}>Less</span>
            {[0.1, 0.3, 0.5, 0.75, 1].map((v) => (
              <span
                key={v}
                className="w-3 h-3 rounded-sm"
                style={{ background: `rgba(232, 197, 71, ${0.15 + v * 0.85})` }}
              />
            ))}
            <span className="text-xs" style={{ color: "var(--text-dim)" }}>More</span>
          </div>
        </div>

        {/* Per-project breakdown */}
        {projectTotals.length > 0 && (
          <div>
            <p className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "var(--text-dim)" }}>
              By Project
            </p>
            <div className="flex flex-col gap-2">
              {projectTotals.map(({ project, seconds }) => {
                const pct = totalSeconds > 0 ? (seconds / totalSeconds) * 100 : 0;
                return (
                  <div key={project.id}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ background: project.color }} />
                        <span className="text-sm" style={{ color: "var(--text)" }}>{project.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
                          {Math.round(pct)}%
                        </span>
                        <span className="text-sm font-mono" style={{ color: "var(--text)" }}>
                          {formatDuration(seconds)}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--surface-3)" }}>
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, background: project.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {totalSessions === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 mt-16" style={{ color: "var(--text-muted)" }}>
            <span className="text-4xl">📈</span>
            <p className="text-sm">Complete sessions to see your stats</p>
          </div>
        )}
      </div>
    </div>
  );
}
