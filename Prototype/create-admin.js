
require('dotenv').config();

const bcrypt = require('bcrypt');
const db = require('./database');

async function main() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error('.env に ADMIN_NAME、ADMIN_EMAIL、ADMIN_PASSWORD を設定してください');
  }

  if (password.length < 12) {
    throw new Error('管理者パスワードは12文字以上にしてください');
  }

  const normalizedEmail = email.trim().toLowerCase();

  const exists = db.prepare(
    'SELECT id FROM users WHERE email = ?'
  ).get(normalizedEmail);

  if (exists) {
    throw new Error('このメールアドレスはすでに登録されています');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  db.prepare(`
    INSERT INTO users (
      name,
      email,
      password_hash,
      role,
      approved
    )
    VALUES (?, ?, ?, 'admin', 1)
  `).run(name.trim(), normalizedEmail, passwordHash);

  console.log('管理者アカウントを作成しました。');
  console.log('メールアドレス:', normalizedEmail);
}

main()
  .catch((error) => {
    console.error('管理者の作成に失敗しました:', error.message);
    process.exitCode = 1;
  })
  .finally(() => {
    db.close();
  });
