import { useFlowStore } from "../store/useFlowStore";
import { enable, disable, isEnabled } from "@tauri-apps/plugin-autostart";
import { useEffect, useState } from "react";

function Row({ label, sublabel, children }: { label: string; sublabel?: string; children: React.ReactNode }) {
  return (
    <div
      className="flex items-center justify-between py-4"
      style={{ borderBottom: "1px solid var(--border)" }}
    >
      <div>
        <p className="text-sm" style={{ color: "var(--text)" }}>{label}</p>
        {sublabel && <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{sublabel}</p>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="w-10 h-6 rounded-full transition-all relative shrink-0"
      style={{ background: value ? "var(--accent)" : "var(--surface-3)" }}
    >
      <span
        className="absolute top-1 w-4 h-4 rounded-full transition-all"
        style={{
          background: value ? "#000" : "var(--text-dim)",
          left: value ? "calc(100% - 1.25rem)" : "0.25rem",
        }}
      />
    </button>
  );
}

function NumberStepper({
  value, min, max, step = 1, onChange, suffix = ""
}: { value: number; min: number; max: number; step?: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onChange(Math.max(min, value - step))}
        className="w-7 h-7 rounded-lg text-sm transition-opacity hover:opacity-70"
        style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
      >−</button>
      <span className="font-mono text-sm w-12 text-center" style={{ color: "var(--text)" }}>
        {value}{suffix}
      </span>
      <button
        onClick={() => onChange(Math.min(max, value + step))}
        className="w-7 h-7 rounded-lg text-sm transition-opacity hover:opacity-70"
        style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
      >+</button>
    </div>
  );
}

export function SettingsView() {
  const { settings, updateSettings } = useFlowStore();
  const [autostartEnabled, setAutostartEnabled] = useState(false);

  useEffect(() => {
    isEnabled().then(setAutostartEnabled).catch(() => {});
  }, []);

  const handleAutostart = async (v: boolean) => {
    try {
      if (v) await enable(); else await disable();
      setAutostartEnabled(v);
      updateSettings({ launchAtLogin: v });
    } catch (e) {
      console.error("Autostart error", e);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-8 pt-7 pb-4 shrink-0">
        <h2 className="font-display text-2xl" style={{ color: "var(--text)" }}>Settings</h2>
      </div>

      <div className="flex-1 scrollable px-8 pb-8">

        {/* Timer */}
        <p className="text-xs font-mono uppercase tracking-widest mb-1 mt-2" style={{ color: "var(--text-dim)" }}>
          Timer
        </p>

        <Row label="Focus Duration" sublabel="Length of each work block">
          <NumberStepper
            value={settings.workDuration} min={5} max={90} step={5}
            onChange={(v) => updateSettings({ workDuration: v })}
            suffix=" min"
          />
        </Row>

        <Row label="Short Break" sublabel="Break between pomodoros">
          <NumberStepper
            value={settings.shortBreak} min={1} max={30} step={1}
            onChange={(v) => updateSettings({ shortBreak: v })}
            suffix=" min"
          />
        </Row>

        <Row label="Long Break" sublabel="Break after completing an interval">
          <NumberStepper
            value={settings.longBreak} min={5} max={60} step={5}
            onChange={(v) => updateSettings({ longBreak: v })}
            suffix=" min"
          />
        </Row>

        <Row label="Long Break Interval" sublabel="Pomodoros before a long break">
          <NumberStepper
            value={settings.longBreakInterval} min={2} max={8} step={1}
            onChange={(v) => updateSettings({ longBreakInterval: v })}
          />
        </Row>

        {/* Automation */}
        <p className="text-xs font-mono uppercase tracking-widest mb-1 mt-6" style={{ color: "var(--text-dim)" }}>
          Automation
        </p>

        <Row label="Auto-start Breaks" sublabel="Automatically begin break when work ends">
          <Toggle value={settings.autoStartBreaks} onChange={(v) => updateSettings({ autoStartBreaks: v })} />
        </Row>

        <Row label="Auto-start Work" sublabel="Automatically begin work after break">
          <Toggle value={settings.autoStartWork} onChange={(v) => updateSettings({ autoStartWork: v })} />
        </Row>

        {/* Notifications & Sound */}
        <p className="text-xs font-mono uppercase tracking-widest mb-1 mt-6" style={{ color: "var(--text-dim)" }}>
          Alerts
        </p>

        <Row label="Notifications" sublabel="System notification on phase change">
          <Toggle value={settings.notificationsEnabled} onChange={(v) => updateSettings({ notificationsEnabled: v })} />
        </Row>

        <Row label="Sound" sublabel="Audio cue on phase change">
          <Toggle value={settings.soundEnabled} onChange={(v) => updateSettings({ soundEnabled: v })} />
        </Row>

        {settings.soundEnabled && (
          <Row label="Volume">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
                {Math.round(settings.soundVolume * 100)}%
              </span>
              <input
                type="range" min={0} max={1} step={0.05}
                value={settings.soundVolume}
                onChange={(e) => updateSettings({ soundVolume: parseFloat(e.target.value) })}
                className="w-28"
                style={{ accentColor: "var(--accent)" }}
              />
            </div>
          </Row>
        )}

        {/* System */}
        <p className="text-xs font-mono uppercase tracking-widest mb-1 mt-6" style={{ color: "var(--text-dim)" }}>
          System
        </p>

        <Row label="Launch at Login" sublabel="Start Flowmodoro when you log in">
          <Toggle value={autostartEnabled} onChange={handleAutostart} />
        </Row>

      </div>
    </div>
  );
}
