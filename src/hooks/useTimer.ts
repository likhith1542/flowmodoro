import { useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useFlowStore } from "../store/useFlowStore";
import { sendNotification } from "@tauri-apps/plugin-notification";
import {
  playWorkComplete,
  playBreakComplete,
  playSessionComplete,
} from "../lib/sounds";

export function useTimer() {
  const {
    timer,
    settings,
    sessions,
    projects,
    tickTimer,
    pauseTimer,
    resumeTimer,
  } = useFlowStore();

  const prevPhaseRef = useRef(timer.phase);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Tick every second when running
  useEffect(() => {
    if (timer.isRunning && timer.phase !== "idle") {
      intervalRef.current = setInterval(() => {
        tickTimer();
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [timer.isRunning, timer.phase]);

  // Broadcast timer state to mini window on every change
  useEffect(() => {
    if (timer.phase === "idle") return;
    const activeSession = sessions.find((s) => s.id === timer.activeSessionId);
    const project = projects.find((p) => p.id === activeSession?.projectId);

    invoke("emit_timer_state", {
      secondsLeft: timer.secondsLeft,
      phase: timer.phase,
      isRunning: timer.isRunning,
      projectColor: project?.color ?? "#7A7A85",
    }).catch(() => {});
  }, [timer.secondsLeft, timer.isRunning, timer.phase]);

  // Listen for toggle from mini window
  useEffect(() => {
    const unlisten = listen("toggle-timer", () => {
      if (timer.isRunning) pauseTimer();
      else resumeTimer();
    });
    return () => { unlisten.then((fn) => fn()); };
  }, [timer.isRunning]);

  // Sound + notification on phase change
  useEffect(() => {
    const prev = prevPhaseRef.current;
    if (prev === timer.phase) return;
    prevPhaseRef.current = timer.phase;

    const vol = settings.soundEnabled ? settings.soundVolume : 0;

    if (timer.phase === "work") {
      // Coming from a break
      playBreakComplete(vol);
      if (settings.notificationsEnabled) {
        sendNotification({ title: "Flowmodoro", body: "Break over — time to focus 🎯" });
      }
    } else if (timer.phase === "short_break") {
      playWorkComplete(vol);
      if (settings.notificationsEnabled) {
        sendNotification({ title: "Flowmodoro", body: "Nice work! Take a short break ☕" });
      }
    } else if (timer.phase === "long_break") {
      playWorkComplete(vol);
      if (settings.notificationsEnabled) {
        sendNotification({ title: "Flowmodoro", body: "Great session! Take a long break 🌿" });
      }
    } else if (timer.phase === "idle") {
      // Session completed naturally
      playSessionComplete(vol);
      if (settings.notificationsEnabled) {
        sendNotification({ title: "Flowmodoro", body: "Session complete! Great work 🏆" });
      }
    }
  }, [timer.phase]);
}
