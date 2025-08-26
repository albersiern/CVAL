use crate::db::DbPool;
use crate::models::{CvalFile, NewCvalFile, UpdateCvalFile, NewCvalFileRequest, UpdateCvalFileRequest};
use crate::schema::cval_files;
use chrono::Utc;
use diesel::prelude::*;
use rocket::http::Status;
use rocket::serde::json::{json, Json, Value};
use rocket::State;
use std::fs::{self, File};
use std::io::Write;
use std::path::Path;

#[get("/cval-files")]
pub async fn list(db_pool: &State<DbPool>) -> Result<Json<Vec<CvalFile>>, Status> {
    let mut conn = db_pool
        .get()
        .map_err(|_| Status::InternalServerError)?;
    
    let files = cval_files::table
        .load::<CvalFile>(&mut conn)
        .map_err(|_| Status::InternalServerError)?;

    Ok(Json(files))
}

#[get("/cval-files/<name>")]
pub async fn get(name: String, db_pool: &State<DbPool>) -> Result<Json<CvalFile>, Status> {
    let mut conn = db_pool
        .get()
        .map_err(|_| Status::InternalServerError)?;
    
    let file = cval_files::table
        .filter(cval_files::name.eq(&name))
        .first::<CvalFile>(&mut conn)
        .optional()
        .map_err(|_| Status::InternalServerError)?;

    match file {
        Some(file) => Ok(Json(file)),
        None => Err(Status::NotFound),
    }
}

#[post("/cval-files", format = "json", data = "<new_file_request>")]
pub async fn create(
    new_file_request: Json<NewCvalFileRequest>,
    db_pool: &State<DbPool>,
) -> Result<Json<CvalFile>, Status> {
    let now = Utc::now().naive_utc();
    
    // Преобразуем binary_data из строки в Vec<u8>, если оно есть
    let binary_data = match &new_file_request.binary_data {
        Some(data) if !data.is_empty() => Some(data.as_bytes().to_vec()),
        _ => None,
    };
    
    // Нормализуем имя файла: убеждаемся, что оно имеет расширение .cval
    let normalized_name = if new_file_request.name.to_lowercase().ends_with(".cval") {
        new_file_request.name.clone()
    } else {
        format!("{}.cval", new_file_request.name)
    };
    
    let file = NewCvalFile {
        name: normalized_name,
        content: new_file_request.content.clone(),
        binary_data,
        created_at: now,
        updated_at: Some(now),
    };

    let mut conn = db_pool
        .get()
        .map_err(|_| Status::InternalServerError)?;
    
    // SQLite не поддерживает RETURNING, поэтому сначала вставляем, затем запрашиваем
    diesel::insert_into(cval_files::table)
        .values(&file)
        .execute(&mut conn)
        .map_err(|_| Status::InternalServerError)?;

    // Сохраняем файл на диск
    if let Err(err) = save_file_to_disk(
        &file.name, 
        Some(&file.content), 
        file.binary_data.as_ref(),
        new_file_request.save_path.as_deref()
    ) {
        eprintln!("Error saving file to disk: {}", err);
        // Не возвращаем ошибку клиенту, так как файл уже сохранен в БД
    }

    // Получаем созданный файл
    let created_file = cval_files::table
        .filter(cval_files::name.eq(&file.name))
        .first::<CvalFile>(&mut conn)
        .map_err(|_| Status::InternalServerError)?;

    Ok(Json(created_file))
}

#[put("/cval-files/<name>", format = "json", data = "<update_file_request>")]
pub async fn update(
    name: String,
    update_file_request: Json<UpdateCvalFileRequest>,
    db_pool: &State<DbPool>,
) -> Result<Json<CvalFile>, Status> {
    let now = Utc::now().naive_utc();
    
    // Преобразуем binary_data из строки в Vec<u8>, если оно есть
    let binary_data = match &update_file_request.binary_data {
        Some(data) if !data.is_empty() => Some(data.as_bytes().to_vec()),
        _ => None,
    };
    
    // Получаем файл из базы данных, чтобы использовать его имя, если новое не указано
    let mut conn = db_pool
        .get()
        .map_err(|_| Status::InternalServerError)?;
    
    let existing_file = cval_files::table
        .filter(cval_files::name.eq(&name))
        .first::<CvalFile>(&mut conn)
        .optional()
        .map_err(|_| Status::InternalServerError)?;
    
    let existing_file = match existing_file {
        Some(file) => file,
        None => return Err(Status::NotFound),
    };
    
    // Нормализуем имя файла: убеждаемся, что оно имеет расширение .cval
    let normalized_name = if let Some(new_name) = &update_file_request.name {
        if new_name.to_lowercase().ends_with(".cval") {
            new_name.clone()
        } else {
            format!("{}.cval", new_name)
        }
    } else {
        // Если имя не указано, используем имя из базы данных
        existing_file.name.clone()
    };
    
    let update_data = UpdateCvalFile {
        name: Some(normalized_name),
        content: update_file_request.content.clone(),
        binary_data,
        updated_at: Some(now),
    };

    // Сохраняем новое имя файла, если оно было изменено
    // Если имя файла изменилось, то мы будем искать файл по старому имени, а сохранять по новому
    // На данный момент мы сохраняем по старому имени

    // Обновляем файл
    let updated_rows = diesel::update(cval_files::table.filter(cval_files::name.eq(&name)))
        .set(&update_data)
        .execute(&mut conn)
        .map_err(|_| Status::InternalServerError)?;

    if updated_rows == 0 {
        return Err(Status::NotFound);
    }
    
    // Сохраняем обновленный файл на диск
    if let Err(err) = save_file_to_disk(
        &name,
        update_data.content.as_ref(),
        update_data.binary_data.as_ref(),
        None // Для обновления используем текущий путь файла
    ) {
        eprintln!("Error saving updated file to disk: {}", err);
        // Не возвращаем ошибку клиенту, так как файл уже обновлен в БД
    }

    let updated_file = cval_files::table
        .filter(cval_files::name.eq(&name))
        .first::<CvalFile>(&mut conn)
        .map_err(|_| Status::InternalServerError)?;

    Ok(Json(updated_file))
}

#[delete("/cval-files/<name>")]
pub async fn delete(name: String, db_pool: &State<DbPool>) -> Result<Value, Status> {
    let mut conn = db_pool
        .get()
        .map_err(|_| Status::InternalServerError)?;
    
    let count = diesel::delete(cval_files::table.filter(cval_files::name.eq(&name)))
        .execute(&mut conn)
        .map_err(|_| Status::InternalServerError)?;

    if count > 0 {
        Ok(json!({"status": "success", "message": "File deleted"}))
    } else {
        Err(Status::NotFound)
    }
}

// Функция для сохранения файлов на диск
fn save_file_to_disk(name: &str, content: Option<&String>, binary_data: Option<&Vec<u8>>, save_path: Option<&str>) -> Result<(), String> {
    // Создаем директорию, если она не существует
    let dir_path = match save_path {
        Some(path) => Path::new(path),
        None => Path::new("data/files")
    };
    if !dir_path.exists() {
        fs::create_dir_all(dir_path).map_err(|e| format!("Failed to create directory: {}", e))?;
    }
    
    // Формируем путь к файлу
    // Используем имя как есть, так как оно уже нормализовано в функциях create и update
    let file_path = dir_path.join(name);
    
    // Сохраняем файл
    let mut file = File::create(&file_path).map_err(|e| format!("Failed to create file: {}", e))?;
    
    // Записываем данные в файл
    if let Some(data) = binary_data {
        file.write_all(data).map_err(|e| format!("Failed to write binary data: {}", e))?;
    } else if let Some(text) = content {
        file.write_all(text.as_bytes()).map_err(|e| format!("Failed to write content: {}", e))?;
    } else {
        // Если нет ни binary_data, ни content, создаем пустой файл
    }
    
    Ok(())
}

// Обработчик OPTIONS запросов для CORS
#[options("/cval-files")]
pub fn options_list() -> Status {
    Status::Ok
}

#[options("/cval-files/<_n>")]
pub fn options_item(_n: String) -> Status {
    Status::Ok
}
