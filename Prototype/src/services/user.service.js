const crypto = require('crypto');
const bcrypt = require('bcrypt');

const db = require('../../database');
const matchingService = require('./matching.service');

// ユーザーを登録
exports.createUser = async (userData) => {

  const name = String(userData.name || '').trim();
  const studentNumber = String(userData.studentNumber || '')
    .trim()
    .toUpperCase();
  const password = userData.password;
  const researchFields = matchingService.parseResearchFields(
    userData.researchFields,
    userData.researchOther
  );

  if (!name || !studentNumber || !password) {
    throw new Error('名前、生徒番号、パスワードを入力してください');
  }

  if (!/^J\d{4}$/.test(studentNumber)) {
    throw new Error('生徒番号は J と4桁の数字で入力してください（例：J2111）');
  }

  // 生徒番号の重複チェック
  const exists = db.prepare(`
    SELECT id
    FROM users
    WHERE student_number = ?
  `).get(studentNumber);

  if (exists) {
    throw new Error('この生徒番号はすでに登録されています');
  }

  // パスワードをハッシュ化
  const passwordHash = await bcrypt.hash(password, 12);

  const create = db.transaction(() => {
    const result = db.prepare(`
      INSERT INTO users (
        name,
        email,
        student_number,
        password_hash,
        role,
        approved
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      name,
      `${studentNumber.toLowerCase()}@students.local`,
      studentNumber,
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
        student_number,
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
  const submittedIdentifier = String(email || '').normalize('NFKC').trim();
  const identifier = submittedIdentifier.toUpperCase();
  const normalizedEmail = submittedIdentifier.toLowerCase();

  const user = db.prepare(`
    SELECT id, name, email, student_number, password_hash, role, approved
    FROM users
    WHERE (
      role = 'student' AND student_number = ?
    ) OR (
      role != 'student' AND email = ?
    )
  `).get(identifier, normalizedEmail);

  // メールアドレスまたはパスワードが違う
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new Error('生徒番号・メールアドレスまたはパスワードが違います');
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
    SELECT id, name, email, student_number, created_at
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

