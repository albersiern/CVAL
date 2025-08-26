use rusqlite::{params, Connection, Result};
use std::path::Path;
use std::sync::{Arc, Mutex};

// use crate::parser::CvalScene; // Будет использоваться позже

pub struct Database {
    conn: Arc<Mutex<Connection>>,
}

impl Database {
    pub fn new(db_path: &Path) -> Result<Self> {
        let conn = Connection::open(db_path)?;
        
        // Создаем таблицу scenes, если она не существует
        conn.execute(
            "CREATE TABLE IF NOT EXISTS scenes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE,
                content TEXT NOT NULL,
                binary_data BLOB,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )",
            [],
        )?;
        
        Ok(Self {
            conn: Arc::new(Mutex::new(conn)),
        })
    }
    
    pub fn save_scene(&self, name: &str, content: &str) -> Result<i64> {
        let conn = self.conn.lock().unwrap();
        
        conn.execute(
            "INSERT OR REPLACE INTO scenes (name, content, updated_at) 
             VALUES (?1, ?2, CURRENT_TIMESTAMP)",
            params![name, content],
        )?;
        
        Ok(conn.last_insert_rowid())
    }
    
    pub fn save_binary_scene(&self, name: &str, content: &str, binary_data: &[u8]) -> Result<i64> {
        let conn = self.conn.lock().unwrap();
        
        conn.execute(
            "INSERT OR REPLACE INTO scenes (name, content, binary_data, updated_at) 
             VALUES (?1, ?2, ?3, CURRENT_TIMESTAMP)",
            params![name, content, binary_data],
        )?;
        
        Ok(conn.last_insert_rowid())
    }
    
    pub fn get_scene(&self, name: &str) -> Result<Option<(String, String)>> {
        let conn = self.conn.lock().unwrap();
        
        let mut stmt = conn.prepare("SELECT name, content FROM scenes WHERE name = ?1")?;
        let mut rows = stmt.query(params![name])?;
        
        if let Some(row) = rows.next()? {
            let name: String = row.get(0)?;
            let content: String = row.get(1)?;
            Ok(Some((name, content)))
        } else {
            Ok(None)
        }
    }
    
    pub fn get_binary_scene(&self, name: &str) -> Result<Option<Vec<u8>>> {
        let conn = self.conn.lock().unwrap();
        
        let mut stmt = conn.prepare("SELECT binary_data FROM scenes WHERE name = ?1")?;
        let mut rows = stmt.query(params![name])?;
        
        if let Some(row) = rows.next()? {
            let binary_data: Vec<u8> = row.get(0)?;
            Ok(Some(binary_data))
        } else {
            Ok(None)
        }
    }
    
    pub fn list_scenes(&self) -> Result<Vec<String>> {
        let conn = self.conn.lock().unwrap();
        
        let mut stmt = conn.prepare("SELECT name FROM scenes ORDER BY updated_at DESC")?;
        let rows = stmt.query_map([], |row| row.get(0))?;
        
        let mut names = Vec::new();
        for name_result in rows {
            names.push(name_result?);
        }
        
        Ok(names)
    }
    
    pub fn delete_scene(&self, name: &str) -> Result<bool> {
        let conn = self.conn.lock().unwrap();
        
        let count = conn.execute("DELETE FROM scenes WHERE name = ?1", params![name])?;
        
        Ok(count > 0)
    }
}
