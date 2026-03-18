import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import {
  Project, Session, Settings, TimerPhase,
  DEFAULT_SETTINGS, PROJECT_COLORS,
} from "../lib/types";
import { loadData, saveData } from "../lib/persistence";

interface TimerState {
  phase: TimerPhase;
  secondsLeft: number;
  isRunning: boolean;
  currentPomodoroIndex: number; // how many work phases have started (0-based)
  activeSessionId: string | null;
  breakStartedAt: string | null;
}

interface FlowStore {
    projects: Project[];
    sessions: Session[];
    settings: Settings;
    isLoaded: boolean;
    timer: TimerState;

    loadAll: () => Promise<void>;
    persist: () => Promise<void>;

    addProject: (name: string, color: string) => void;
    deleteProject: (id: string) => void;
    updateProject: (
        id: string,
        patch: Partial<Pick<Project, "name" | "color">>,
    ) => void;

    startSession: (opts: {
        projectId: string;
        label: string;
        focusNote: string;
        plannedPomodoros: number;
    }) => void;
    abandonSession: () => void;
    completeSession: () => void;

    tickTimer: () => void;
    pauseTimer: () => void;
    resumeTimer: () => void;
    skipPhase: () => void;
    _advancePhase: (autoStartRespected: boolean) => void;

    updateSettings: (patch: Partial<Settings>) => void;
}

const phaseSeconds = (phase: TimerPhase, settings: Settings): number => {
  switch (phase) {
    case "work":        return settings.workDuration * 60;
    case "short_break": return settings.shortBreak * 60;
    case "long_break":  return settings.longBreak * 60;
    default:            return 0;
  }
};

const idleTimer = (): TimerState => ({
  phase: "idle",
  secondsLeft: 0,
  isRunning: false,
  currentPomodoroIndex: 0,
  activeSessionId: null,
  breakStartedAt: null,
});

export const useFlowStore = create<FlowStore>((set, get) => ({
  projects: [],
  sessions: [],
  settings: { ...DEFAULT_SETTINGS },
  isLoaded: false,
  timer: idleTimer(),

  loadAll: async () => {
    const data = await loadData();
    set({
      projects: data.projects,
      sessions: data.sessions,
      settings: { ...DEFAULT_SETTINGS, ...data.settings },
      isLoaded: true,
    });
  },

  persist: async () => {
    const { projects, sessions, settings } = get();
    await saveData({ projects, sessions, settings });
  },

  // ── Projects ──────────────────────────────────────────────────────────────
  addProject: (name, color) => {
    const project: Project = {
      id: uuidv4(), name, color,
      totalFocusSeconds: 0,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ projects: [...s.projects, project] }));
    get().persist();
  },

  deleteProject: (id) => {
    set((s) => ({ projects: s.projects.filter((p) => p.id !== id) }));
    get().persist();
  },

  updateProject: (id, patch) => {
    set((s) => ({
      projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    get().persist();
  },

  // ── Sessions ──────────────────────────────────────────────────────────────
  startSession: ({ projectId, label, focusNote, plannedPomodoros }) => {
    const { settings, projects } = get();
    const project = projects.find((p) => p.id === projectId);
    const session: Session = {
      id: uuidv4(),
      projectId,
      projectName: project?.name ?? "Unknown",
      projectColor: project?.color ?? "#7A7A85",
      label,
      focusNote,
      plannedPomodoros,
      completedPomodoros: 0,
      workDurationSeconds: settings.workDuration * 60,
      shortBreakSeconds: settings.shortBreak * 60,
      longBreakSeconds: settings.longBreak * 60,
      longBreakInterval: settings.longBreakInterval,
      actualFocusSeconds: 0,
      breaks: [],
      startedAt: new Date().toISOString(),
      completedAt: null,
      abandoned: false,
    };
    set((s) => ({
      sessions: [...s.sessions, session],
      timer: {
        phase: "work",
        secondsLeft: settings.workDuration * 60,
        isRunning: true,
        currentPomodoroIndex: 0,
        activeSessionId: session.id,
        breakStartedAt: null,
      },
    }));
    get().persist();
  },

  abandonSession: () => {
    const { timer } = get();
    if (!timer.activeSessionId) return;
    set((s) => ({
      sessions: s.sessions.map((sess) =>
        sess.id === timer.activeSessionId
          ? { ...sess, abandoned: true, completedAt: new Date().toISOString() }
          : sess
      ),
      timer: idleTimer(),
    }));
    get().persist();
  },

  completeSession: () => {
    const { timer } = get();
    if (!timer.activeSessionId) return;
    set((s) => ({
      sessions: s.sessions.map((sess) =>
        sess.id === timer.activeSessionId
          ? { ...sess, completedAt: new Date().toISOString() }
          : sess
      ),
      timer: idleTimer(),
    }));
    get().persist();
  },

  // ── Timer ─────────────────────────────────────────────────────────────────
  tickTimer: () => {
    const { timer } = get();
    if (!timer.isRunning || timer.phase === "idle") return;

    // Accumulate focus seconds
    if (timer.phase === "work" && timer.activeSessionId) {
      set((s) => ({
        sessions: s.sessions.map((sess) =>
          sess.id === timer.activeSessionId
            ? { ...sess, actualFocusSeconds: sess.actualFocusSeconds + 1 }
            : sess
        ),
        projects: s.projects.map((p) => {
          const sess = s.sessions.find((sess) => sess.id === timer.activeSessionId);
          return sess && p.id === sess.projectId
            ? { ...p, totalFocusSeconds: p.totalFocusSeconds + 1 }
            : p;
        }),
      }));
    }

    if (timer.secondsLeft - 1 > 0) {
      set((s) => ({ timer: { ...s.timer, secondsLeft: s.timer.secondsLeft - 1 } }));
      return;
    }

    // Phase ended naturally
    get()._advancePhase(true);
  },

  skipPhase: () => {
    get()._advancePhase(false);
  },

  // @ts-ignore internal
  _advancePhase: (autoStartRespected: boolean) => {
    const { timer, settings } = get();
    if (timer.phase === "idle") return;

    // ── Ending a WORK phase ──────────────────────────────────────────────
    if (timer.phase === "work" && timer.activeSessionId) {
      const activeSession = get().sessions.find((s) => s.id === timer.activeSessionId);
      if (!activeSession) return;

      const newCompleted = activeSession.completedPomodoros + 1;

      // Increment completed count
      set((s) => ({
        sessions: s.sessions.map((sess) =>
          sess.id === timer.activeSessionId
            ? { ...sess, completedPomodoros: newCompleted }
            : sess
        ),
      }));

      // Last pomodoro done — complete session, no break
      if (newCompleted >= activeSession.plannedPomodoros) {
        get().completeSession();
        return;
      }

      // Decide break type
      const isLongBreak = newCompleted % activeSession.longBreakInterval === 0;
      const nextP: TimerPhase = isLongBreak ? "long_break" : "short_break";
      const autoStart = autoStartRespected ? settings.autoStartBreaks : true;

      set((s) => ({
        timer: {
          ...s.timer,
          phase: nextP,
          secondsLeft: phaseSeconds(nextP, settings),
          isRunning: autoStart,
          currentPomodoroIndex: newCompleted,
          breakStartedAt: new Date().toISOString(),
        },
      }));
      get().persist();
      return;
    }

    // ── Ending a BREAK phase ─────────────────────────────────────────────
    if ((timer.phase === "short_break" || timer.phase === "long_break") && timer.activeSessionId) {
      // Record break duration
      if (timer.breakStartedAt) {
        const durationSeconds = autoStartRespected
          ? phaseSeconds(timer.phase, settings)
          : phaseSeconds(timer.phase, settings) - timer.secondsLeft;
        set((s) => ({
          sessions: s.sessions.map((sess) =>
            sess.id === timer.activeSessionId
              ? {
                  ...sess,
                  breaks: [...sess.breaks, {
                    startedAt: timer.breakStartedAt!,
                    endedAt: new Date().toISOString(),
                    durationSeconds,
                  }],
                }
              : sess
          ),
        }));
      }

      const autoStart = autoStartRespected ? settings.autoStartWork : true;

      set((s) => ({
        timer: {
          ...s.timer,
          phase: "work",
          secondsLeft: phaseSeconds("work", settings),
          isRunning: autoStart,
          breakStartedAt: null,
        },
      }));
      get().persist();
      return;
    }
  },

  pauseTimer: () => set((s) => ({ timer: { ...s.timer, isRunning: false } })),
  resumeTimer: () => set((s) => ({ timer: { ...s.timer, isRunning: true } })),

  updateSettings: (patch) => {
    set((s) => ({ settings: { ...s.settings, ...patch } }));
    get().persist();
  },
}));

export { PROJECT_COLORS };
