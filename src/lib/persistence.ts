import { BaseDirectory, readTextFile, writeTextFile, exists, mkdir } from "@tauri-apps/plugin-fs";
import { AppData, DEFAULT_SETTINGS } from "./types";

const DATA_FILE = "flowmodoro/data.json";

const defaultData = (): AppData => ({
  projects: [],
  sessions: [],
  settings: { ...DEFAULT_SETTINGS },
});

export async function loadData(): Promise<AppData> {
  try {
    const fileExists = await exists(DATA_FILE, { baseDir: BaseDirectory.AppData });
    if (!fileExists) return defaultData();
    const raw = await readTextFile(DATA_FILE, { baseDir: BaseDirectory.AppData });
    return JSON.parse(raw) as AppData;
  } catch {
    return defaultData();
  }
}

export async function saveData(data: AppData): Promise<void> {
  try {
    await mkdir("flowmodoro", { baseDir: BaseDirectory.AppData, recursive: true });
    await writeTextFile(DATA_FILE, JSON.stringify(data, null, 2), {
      baseDir: BaseDirectory.AppData,
    });
  } catch (e) {
    console.error("Failed to save data", e);
  }
}
