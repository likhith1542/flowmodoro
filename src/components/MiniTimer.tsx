import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useEffect, useState } from "react";
import "../index.css";

interface TimerState {
    secondsLeft: number;
    phase: string;
    isRunning: boolean;
    projectColor: string;
}

export function MiniTimer() {
    const [state, setState] = useState<TimerState>({
        secondsLeft: 0,
        phase: "idle",
        isRunning: false,
        projectColor: "#7A7A85",
    });

    useEffect(() => {
        let unlisten: (() => void) | null = null;
        const t = setTimeout(async () => {
            unlisten = await listen<TimerState>("timer-state", (event) => {
                setState(event.payload);
            });
        }, 100);
        return () => {
            clearTimeout(t);
            if (unlisten) unlisten();
        };
    }, []);

    const mins = String(Math.floor(state.secondsLeft / 60)).padStart(2, "0");
    const secs = String(state.secondsLeft % 60).padStart(2, "0");

    const phaseColor: Record<string, string> = {
        work: "var(--work)",
        short_break: "var(--break)",
        long_break: "var(--long)",
        idle: "var(--text-muted)",
    };

    const color = phaseColor[state.phase] ?? "var(--text-muted)";

    return (
        <div
            className="w-full h-full flex items-center justify-between px-4"
            style={{
                background: "#141416",
                borderRadius: "12px",
                cursor: "grab",
            }}
            onMouseDown={(e) => {
                if ((e.target as HTMLElement).closest("button")) return;
                invoke("start_dragging_mini").catch(() => {});
            }}
        >
            <div className="flex items-center gap-2.5">
                <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: state.projectColor }}
                />
                <span
                    className="font-mono font-semibold text-xl"
                    style={{ color, letterSpacing: "-0.04em" }}
                >
                    {mins}:{secs}
                </span>
            </div>

            <div className="flex items-center gap-1.5">
                <button
                    onClick={() => invoke("toggle_mini_timer")}
                    className="w-7 h-7 rounded-lg text-xs transition-opacity hover:opacity-70 flex items-center justify-center"
                    style={{
                        background: "var(--surface-3)",
                        color: "var(--text)",
                    }}
                >
                    {state.isRunning ? "⏸" : "▶"}
                </button>
                <button
                    onClick={() => invoke("close_mini_window")}
                    className="w-7 h-7 rounded-lg text-xs transition-opacity hover:opacity-70 flex items-center justify-center"
                    style={{
                        background: "var(--surface-3)",
                        color: "var(--text-muted)",
                    }}
                >
                    ✕
                </button>
            </div>
        </div>
    );
}
