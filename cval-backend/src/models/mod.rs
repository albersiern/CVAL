use crate::schema::cval_files;
use chrono::NaiveDateTime;
use serde::{Deserialize, Serialize};
use diesel::prelude::*;

#[derive(Debug, Serialize, Deserialize, Queryable)]
#[diesel(table_name = cval_files)]
#[diesel(check_for_backend(diesel::sqlite::Sqlite))]
pub struct CvalFile {
    pub id: Option<i32>,
    pub name: String,
    pub content: String,
    pub binary_data: Option<Vec<u8>>,
    pub created_at: NaiveDateTime,
    pub updated_at: Option<NaiveDateTime>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct NewCvalFileRequest {
    pub name: String,
    pub content: String,
    pub binary_data: Option<String>,
    pub save_path: Option<String>, // Путь для сохранения физического файла
}

#[derive(Debug, Serialize, Deserialize, Insertable)]
#[diesel(table_name = cval_files)]
pub struct NewCvalFile {
    pub name: String,
    pub content: String,
    pub binary_data: Option<Vec<u8>>,
    pub created_at: NaiveDateTime,
    pub updated_at: Option<NaiveDateTime>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct UpdateCvalFileRequest {
    pub name: Option<String>,
    pub content: Option<String>,
    pub binary_data: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, AsChangeset)]
#[diesel(table_name = cval_files)]
pub struct UpdateCvalFile {
    pub name: Option<String>,
    pub content: Option<String>,
    pub binary_data: Option<Vec<u8>>,
    pub updated_at: Option<NaiveDateTime>,
}
