import { getCurrentWindow } from "@tauri-apps/api/window";

export function TitleBar({ title = "Flowmodoro" }: { title?: string }) {
    const win = getCurrentWindow();

    return (
        <div
            data-tauri-drag-region
            className="flex items-center justify-between px-4 h-10 shrink-0"
            style={{ borderBottom: "1px solid var(--border)" }}
            onMouseDown={(e) => {
                if ((e.target as HTMLElement).closest("button")) return;
                win.startDragging();
            }}
        >
            <span
                className="text-xs font-mono tracking-widest uppercase"
                style={{ color: "var(--text-dim)" }}
            >
                {title}
            </span>

            <div className="flex items-center gap-1.5">
                <button
                    onClick={() => win.minimize()}
                    className="w-3 h-3 rounded-full transition-opacity hover:opacity-80"
                    style={{ background: "#FECA57" }}
                    title="Minimize"
                />
                <button
                    onClick={() => win.close()}
                    className="w-3 h-3 rounded-full transition-opacity hover:opacity-80"
                    style={{ background: "#FF6B6B" }}
                    title="Close"
                />
            </div>
        </div>
    );
}
