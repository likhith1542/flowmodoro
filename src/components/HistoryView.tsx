import { useFlowStore } from "../store/useFlowStore";
import { format, isToday, isYesterday } from "date-fns";

interface Props {
  filterProjectId: string | null;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function groupLabel(dateStr: string): string {
  const d = new Date(dateStr);
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "EEEE, MMM d");
}

export function HistoryView({ filterProjectId }: Props) {
  const { sessions } = useFlowStore();

  const filtered = sessions
    .filter((s) => !filterProjectId || s.projectId === filterProjectId)
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

  const groups: Record<string, typeof filtered> = {};
  for (const s of filtered) {
    const key = new Date(s.startedAt).toDateString();
    if (!groups[key]) groups[key] = [];
    groups[key].push(s);
  }

  if (filtered.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3" style={{ color: "var(--text-muted)" }}>
        <span className="text-4xl">📭</span>
        <p className="text-sm">No sessions yet. Start focusing!</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-8 pt-7 pb-4 shrink-0">
        <h2 className="font-display text-2xl" style={{ color: "var(--text)" }}>History</h2>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          {filtered.length} session{filtered.length !== 1 ? "s" : ""} recorded
        </p>
      </div>

      <div className="flex-1 scrollable px-8 pb-8">
        {Object.entries(groups).map(([key, daySessions]) => {
          const dayFocus = daySessions
            .filter((s) => !s.abandoned)
            .reduce((sum, s) => sum + s.actualFocusSeconds, 0);

          return (
            <div key={key} className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--text-dim)" }}>
                  {groupLabel(daySessions[0].startedAt)}
                </span>
                <span className="text-xs font-mono" style={{ color: "var(--accent)" }}>
                  {formatDuration(dayFocus)}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {daySessions.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-4 px-4 py-3 rounded-xl"
                    style={{
                      background: "var(--surface-2)",
                      border: "1px solid var(--border)",
                      opacity: s.abandoned ? 0.5 : 1,
                    }}
                  >
                    {/* Use snapshot color — works even after project deletion */}
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: s.projectColor }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>
                        {s.label}
                      </p>
                      <p className="text-xs mt-0.5 truncate" style={{ color: "var(--text-muted)" }}>
                        {s.projectName} · {format(new Date(s.startedAt), "h:mm a")}
                        {s.focusNote && ` · "${s.focusNote}"`}
                      </p>
                    </div>
                    <div className="flex flex-col items-end shrink-0 gap-1">
                      <span className="font-mono text-sm" style={{ color: "var(--text)" }}>
                        {formatDuration(s.actualFocusSeconds)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {Array.from({ length: s.plannedPomodoros }).map((_, i) => (
                          <span
                            key={i}
                            className="w-1.5 h-1.5 rounded-full"
                            style={{
                              background: i < s.completedPomodoros ? "var(--accent)" : "var(--surface-3)",
                            }}
                          />
                        ))}
                        {s.abandoned && (
                          <span className="text-xs ml-1" style={{ color: "var(--danger)" }}>abandoned</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
