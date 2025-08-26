// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod parser;
mod db;
mod commands;

// use std::path::PathBuf; // Не используется в данный момент
use std::sync::Mutex;
use tauri::Manager;
use commands::AppState;
use db::Database;

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            // Получаем путь к директории данных приложения
            let app_dir = app.path().app_data_dir().expect("Не удалось получить директорию данных приложения");
            std::fs::create_dir_all(&app_dir).expect("Не удалось создать директорию данных приложения");
            
            // Путь к файлу базы данных
            let db_path = app_dir.join("cval.db");
            
            // Инициализируем базу данных
            let db = Database::new(&db_path).expect("Не удалось инициализировать базу данных");
            
            // Устанавливаем состояние приложения
            app.manage(AppState {
                db: Mutex::new(db),
            });
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::save_cval_file,
            commands::get_cval_file,
            commands::list_cval_files,
            commands::delete_cval_file,
        ])
        .run(tauri::generate_context!())
        .expect("Ошибка при запуске приложения");
}
