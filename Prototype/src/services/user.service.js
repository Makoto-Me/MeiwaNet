const crypto = require('crypto');
const bcrypt = require('bcrypt');

const db = require('../../database');
const matchingService = require('./matching.service');

// ユーザーを登録
exports.createUser = async (userData) => {

  const name = String(userData.name || '').trim();
  const email = String(userData.email || '').trim().toLowerCase();
  const password = userData.password;
  const researchFields = matchingService.parseResearchFields(
    userData.researchFields,
    userData.researchOther
  );

  if (!name || !email || !password) {
    throw new Error('名前、メールアドレス、パスワードを入力してください');
  }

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
  const passwordHash = await bcrypt.hash(password, 12);

  const create = db.transaction(() => {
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
      name,
      email,
      passwordHash,
      'student',
      0
    );

    matchingService.saveResearchFields(result.lastInsertRowid, researchFields);

    return db.prepare(`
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
  });

  return create();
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


//管理者が先生アカウントを作成する
exports.createTeacher = async (teacherData) => {
  const name = teacherData.name?.trim();
  const email = teacherData.email?.trim().toLowerCase();
  const password = teacherData.password;

  if (!name || !email || !password) {
    throw new Error('名前、メールアドレス、パスワードを入力してください');
  }

  if (password.length < 12) {
    throw new Error('パスワードは12文字以上にしてください');
  }

  const exists = db.prepare(`
    SELECT id FROM users WHERE email = ?
  `).get(email);

  if (exists) {
    throw new Error('このメールアドレスはすでに登録されています');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const result = db.prepare(`
    INSERT INTO users (
      name,
      email,
      password_hash,
      role,
      approved
    )
    VALUES (?, ?, ?, 'teacher', 1)
  `).run(name, email, passwordHash);

  return db.prepare(`
    SELECT id, name, email, role, approved
    FROM users
    WHERE id = ?
  `).get(result.lastInsertRowid);
};




/**
 * 承認待ちの生徒一覧を取得する
 */
exports.getPendingStudents = () => {
  return db.prepare(`
    SELECT id, name, email, created_at
    FROM users
    WHERE role = 'student'
      AND approved = 0
    ORDER BY created_at ASC
  `).all();
};

/**
 * 生徒のアカウントを承認する
 */
exports.approveStudent = (studentId) => {
  const id = Number(studentId);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('生徒IDが正しくありません');
  }

  const result = db.prepare(`
    UPDATE users
    SET approved = 1
    WHERE id = ?
      AND role = 'student'
      AND approved = 0
  `).run(id);

  if (result.changes === 0) {
    throw new Error('申請が見つからないか、すでに承認されています');
  }

  return db.prepare(`
    SELECT id, name, email, role, approved
    FROM users
    WHERE id = ?
  `).get(id);
};

