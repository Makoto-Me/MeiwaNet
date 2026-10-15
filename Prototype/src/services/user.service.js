const crypto = require('crypto');
const bcrypt = require('bcrypt');

const db = require('../../database');

// ユーザーを登録
exports.createUser = async (userData) => {

  // メールアドレスを小文字にする
  const email = userData.email.toLowerCase();

  // メールアドレスの重複チェック
  const exists = db.prepare(`
    SELECT id
    FROM users
    WHERE email = ?
  `).get(email);

  if (exists) {
    throw new Error('このメールアドレスはすでに登録されています');
  }

  // パスワードをハッシュ化
  const passwordHash = await bcrypt.hash(userData.password, 12);

  // ユーザーを登録
  const result = db.prepare(`
    INSERT INTO users (
      name,
      email,
      password_hash,
      role,
      approved
    )
    VALUES (?, ?, ?, ?, ?)
  `).run(
    userData.name,
    email,
    passwordHash,
    'student',
    0
  );

  // 登録されたユーザーを取得
  const user = db.prepare(`
    SELECT
      id,
      name,
      email,
      role,
      approved,
      created_at
    FROM users
    WHERE id = ?
  `).get(result.lastInsertRowid);

  return user;
};


//ログイン処理

 // メールアドレスとパスワードでログイン
exports.loginUser = async (email, password) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = db.prepare(`
    SELECT id, name, email, password_hash, role, approved
    FROM users
    WHERE email = ?
  `).get(normalizedEmail);

  // メールアドレスまたはパスワードが違う
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new Error('メールアドレスまたはパスワードが違います');
  }

  // 未承認の生徒はログインできない
  if (user.role === 'student' && user.approved !== 1) {
    throw new Error('先生の承認が完了していません');
  }

  // パスワード情報は返さない
  delete user.password_hash;

  return user;
};
