const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const usersFile = path.join(
  __dirname,
  '../../public/userdata/users.json'
);

// ユーザー一覧を取得
const getUsers = () => {
  const data = fs.readFileSync(usersFile, 'utf-8');
  return JSON.parse(data);
};

// パスワードをハッシュ化
const hashPassword = (password) => {
  return crypto
    .createHash('sha256')
    .update(password)
    .digest('hex');
};

// ユーザーを登録
exports.createUser = (userData) => {
  const users = getUsers();

  // メールアドレスの重複チェック
  const exists = users.some(
    user => user.email.toLowerCase() === userData.email.toLowerCase()
  );

  if (exists) {
    throw new Error('このメールアドレスはすでに登録されています');
  }

  const user = {
    id: crypto.randomUUID(),
    name: userData.name,
    email: userData.email,
    password: hashPassword(userData.password),
    role: 'student',
    grade: userData.grade,
    class: userData.class,
    student_number: userData.student_number,
    approved: false
  };

  users.push(user);

  fs.writeFileSync(
    usersFile,
    JSON.stringify(users, null, 2),
    'utf-8'
  );

  return user;
};
