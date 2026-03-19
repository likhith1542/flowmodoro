import { useEffect, useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { SessionStarter } from "./components/SessionStarter";
import { TimerView } from "./components/TimerView";
import { HistoryView } from "./components/HistoryView";
import { StatsView } from "./components/StatsView";
import { SettingsView } from "./components/SettingsView";
import { useFlowStore } from "./store/useFlowStore";
import { useTimer } from "./hooks/useTimer";
import { primeAudio } from "./lib/sounds";

type View = "timer" | "history" | "stats" | "settings";

export default function App() {
    const { loadAll, isLoaded, timer } = useFlowStore();
    const [view, setView] = useState<View>("timer");
    const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

    useTimer();

    useEffect(() => {
        loadAll();
        const prime = () => {
            primeAudio();
            window.removeEventListener("click", prime);
        };
        window.addEventListener("click", prime);
        return () => window.removeEventListener("click", prime);
    }, []);

    if (!isLoaded) {
        return (
            <div
                className="w-full h-full flex items-center justify-center overflow-hidden"
                style={{ background: "var(--bg)" }}
            >
                <span
                    className="font-mono text-sm"
                    style={{ color: "var(--text-dim)" }}
                >
                    Loading...
                </span>
            </div>
        );
    }

    const sessionActive =
        timer.phase !== "idle" && timer.activeSessionId !== null;

    return (
        <div
            className="w-full h-full flex flex-col overflow-hidden"
            style={{ background: "var(--bg)" }}
        >
            <div className="flex flex-1 overflow-hidden">
                <Sidebar
                    activeView={view}
                    setView={setView}
                    activeProjectId={activeProjectId}
                    setActiveProjectId={setActiveProjectId}
                />
                <main
                    className="flex-1 flex overflow-hidden"
                    style={{ background: "var(--bg)" }}
                >
                    {view === "timer" &&
                        (sessionActive ? (
                            <TimerView />
                        ) : (
                            <SessionStarter
                                defaultProjectId={activeProjectId}
                            />
                        ))}
                    {view === "history" && (
                        <HistoryView filterProjectId={activeProjectId} />
                    )}
                    {view === "stats" && (
                        <StatsView filterProjectId={activeProjectId} />
                    )}
                    {view === "settings" && <SettingsView />}
                </main>
            </div>
        </div>
    );
}
