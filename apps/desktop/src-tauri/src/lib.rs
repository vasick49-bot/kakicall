use std::{
    fs,
    path::{Path, PathBuf},
};

use tauri::Manager;

fn save_diagnostic_log_to_path(path: &Path, log: &str) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|error| error.to_string())?;
    }
    fs::write(path, log).map_err(|error| error.to_string())
}

fn diagnostic_log_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    if cfg!(debug_assertions) {
        let manifest_dir = Path::new(env!("CARGO_MANIFEST_DIR"));
        let desktop_dir = manifest_dir
            .parent()
            .ok_or_else(|| "Desktop directory is unavailable".to_string())?;
        Ok(desktop_dir.join("kakicall-diagnostic.log"))
    } else {
        app.path()
            .app_data_dir()
            .map_err(|error| error.to_string())
            .map(|directory| directory.join("kakicall-diagnostic.log"))
    }
}

#[tauri::command]
fn save_diagnostic_log(app: tauri::AppHandle, log: &str) -> Result<String, String> {
    let path = diagnostic_log_path(&app)?;
    save_diagnostic_log_to_path(&path, log)?;
    Ok(path.to_string_lossy().into_owned())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![save_diagnostic_log])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::save_diagnostic_log_to_path;

    #[test]
    fn saves_diagnostic_log() {
        let path = std::env::temp_dir().join(format!(
            "kakicall-diagnostic-test-{}.log",
            std::process::id()
        ));

        save_diagnostic_log_to_path(&path, "diagnostic entry").unwrap();
        assert_eq!(
            std::fs::read_to_string(&path).unwrap(),
            "diagnostic entry"
        );

        std::fs::remove_file(path).unwrap();
    }
}
