const Database = require('better-sqlite3');
const path = require('path');

// データベースファイルの場所
const dbPath = path.join(__dirname, 'database.sqlite');

// SQLiteデータベースを開く
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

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

const userColumns = db.prepare('PRAGMA table_info(users)').all();
if (!userColumns.some(column => column.name === 'student_number')) {
  db.exec(`
    ALTER TABLE users ADD COLUMN student_number TEXT;
  `);
}
db.exec(`
  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_student_number
    ON users(student_number)
    WHERE student_number IS NOT NULL;
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS user_research_fields (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    field_value TEXT NOT NULL,
    normalized_value TEXT NOT NULL,
    PRIMARY KEY (user_id, normalized_value)
  );

  CREATE TABLE IF NOT EXISTS research_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_by INTEGER NOT NULL REFERENCES users(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS research_group_members (
    group_id INTEGER NOT NULL REFERENCES research_groups(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (group_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS research_group_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER NOT NULL REFERENCES research_groups(id) ON DELETE CASCADE,
    author_id INTEGER NOT NULL REFERENCES users(id),
    body TEXT NOT NULL DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS research_group_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER NOT NULL REFERENCES research_group_posts(id) ON DELETE CASCADE,
    stored_name TEXT NOT NULL UNIQUE,
    original_name TEXT NOT NULL,
    size INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_research_fields_normalized
    ON user_research_fields(normalized_value);
  CREATE INDEX IF NOT EXISTS idx_group_members_user
    ON research_group_members(user_id, group_id);
  CREATE INDEX IF NOT EXISTS idx_group_posts_group
    ON research_group_posts(group_id, created_at);
`);

module.exports = db;