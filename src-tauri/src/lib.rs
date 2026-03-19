use tauri::{Manager, Emitter};

#[tauri::command]
fn open_mini_window(app: tauri::AppHandle) {
    if let Some(win) = app.get_webview_window("mini") {
        let _ = win.show();
        let _ = win.set_focus();
    }
}

#[tauri::command]
fn close_mini_window(app: tauri::AppHandle) {
    if let Some(win) = app.get_webview_window("mini") {
        let _ = win.hide();
    }
}

#[tauri::command]
fn start_dragging_mini(app: tauri::AppHandle) {
    if let Some(win) = app.get_webview_window("mini") {
        let _ = win.start_dragging();
    }
}

#[tauri::command]
fn toggle_mini_timer(app: tauri::AppHandle) {
    let _ = app.emit("toggle-timer", ());
}

#[tauri::command]
fn emit_timer_state(
    app: tauri::AppHandle,
    seconds_left: u32,
    phase: String,
    is_running: bool,
    project_color: String,
) {
    let payload = serde_json::json!({
        "secondsLeft": seconds_left,
        "phase": phase,
        "isRunning": is_running,
        "projectColor": project_color,
    });
    let _ = app.emit("timer-state", payload.clone());
    if let Some(win) = app.get_webview_window("mini") {
        let _ = win.emit("timer-state", payload);
    }
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec![]),
        ))
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .invoke_handler(tauri::generate_handler![
            open_mini_window,
            close_mini_window,
            emit_timer_state,
            start_dragging_mini,
            toggle_mini_timer,
        ])
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                if window.label() == "main" {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .build(tauri::generate_context!())
        .expect("error building tauri application")
        .run(|app, event| {
            #[cfg(target_os = "macos")]
            if let tauri::RunEvent::Reopen { .. } = event {
                if let Some(win) = app.get_webview_window("main") {
                    let _ = win.show();
                    let _ = win.set_focus();
                }
            }
        });
}