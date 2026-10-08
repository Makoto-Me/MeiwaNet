const Database = require('better-sqlite3');
const path = require('path');

// データベースファイルの場所
const dbPath = path.join(__dirname, 'database.sqlite');

// SQLiteデータベースを開く
const db = new Database(dbPath);

// usersテーブルを作成
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'student',
    approved INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

module.exports = db;