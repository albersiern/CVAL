// Импорты
use std::sync::Mutex;
use tauri::{command, State};

use crate::db::Database;
use crate::parser::CvalScene;

pub struct AppState {
    pub db: Mutex<Database>,
}

#[command]
pub fn save_cval_file(
    state: State<AppState>,
    name: String,
    content: String,
) -> Result<String, String> {
    let db = state.db.lock().unwrap();
    
    // Сохраняем текстовое содержимое в базу данных
    match db.save_scene(&name, &content) {
        Ok(_) => {
            // Пытаемся скомпилировать CVAL в бинарный формат
            match CvalScene::parse(&content) {
                Ok(scene) => {
                    match scene.to_binary() {
                        Ok(binary_data) => {
                            // Если компиляция успешна, сохраняем бинарные данные
                            match db.save_binary_scene(&name, &content, &binary_data) {
                                Ok(_) => Ok(format!("Файл {} успешно сохранен и скомпилирован", name)),
                                Err(e) => Ok(format!("Файл {} сохранен, но бинарные данные не сохранены: {}", name, e)),
                            }
                        },
                        Err(e) => Ok(format!("Файл {} сохранен, но не скомпилирован: {}", name, e)),
                    }
                },
                Err(e) => Ok(format!("Файл {} сохранен, но не скомпилирован: {}", name, e)),
            }
        },
        Err(e) => Err(format!("Ошибка при сохранении файла {}: {}", name, e)),
    }
}

#[command]
pub fn get_cval_file(
    state: State<AppState>,
    name: String,
) -> Result<String, String> {
    let db = state.db.lock().unwrap();
    
    match db.get_scene(&name) {
        Ok(Some((_, content))) => Ok(content),
        Ok(None) => Err(format!("Файл {} не найден", name)),
        Err(e) => Err(format!("Ошибка при получении файла {}: {}", name, e)),
    }
}

#[command]
pub fn list_cval_files(
    state: State<AppState>,
) -> Result<Vec<String>, String> {
    let db = state.db.lock().unwrap();
    
    match db.list_scenes() {
        Ok(files) => Ok(files),
        Err(e) => Err(format!("Ошибка при получении списка файлов: {}", e)),
    }
}

#[command]
pub fn delete_cval_file(
    state: State<AppState>,
    name: String,
) -> Result<bool, String> {
    let db = state.db.lock().unwrap();
    
    match db.delete_scene(&name) {
        Ok(deleted) => {
            if deleted {
                Ok(true)
            } else {
                Err(format!("Файл {} не найден", name))
            }
        },
        Err(e) => Err(format!("Ошибка при удалении файла {}: {}", name, e)),
    }
}
