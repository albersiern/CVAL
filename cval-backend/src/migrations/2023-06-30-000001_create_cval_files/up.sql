CREATE TABLE cval_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    content TEXT NOT NULL,
    binary_data BLOB,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP
);
