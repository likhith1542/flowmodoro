export type TimerPhase = "work" | "short_break" | "long_break" | "idle";

export interface Project {
  id: string;
  name: string;
  color: string;
  totalFocusSeconds: number;
  createdAt: string;
}

export interface Break {
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
}

export interface Session {
  id: string;
  projectId: string;
  // Snapshots so history works even after project deletion
  projectName: string;
  projectColor: string;
  label: string;
  focusNote: string;
  plannedPomodoros: number;
  completedPomodoros: number;
  workDurationSeconds: number;
  shortBreakSeconds: number;
  longBreakSeconds: number;
  longBreakInterval: number;
  actualFocusSeconds: number;
  breaks: Break[];
  startedAt: string;
  completedAt: string | null;
  abandoned: boolean;
}

export interface Settings {
  workDuration: number;
  shortBreak: number;
  longBreak: number;
  longBreakInterval: number;
  autoStartBreaks: boolean;
  autoStartWork: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  notificationsEnabled: boolean;
  launchAtLogin: boolean;
}

export interface AppData {
  projects: Project[];
  sessions: Session[];
  settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = {
  workDuration: 25,
  shortBreak: 5,
  longBreak: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartWork: false,
  soundEnabled: true,
  soundVolume: 0.6,
  notificationsEnabled: true,
  launchAtLogin: false,
};

export const PROJECT_COLORS = [
  "#FF6B6B", "#FF9F43", "#FECA57", "#48DBFB",
  "#1DD1A1", "#FF9FF3", "#54A0FF", "#5F27CD",
  "#C8D6E5", "#EE5A24",
];
