const userService = require('../services/user.service');

exports.register = async (req, res) => {
  try {

    const user = await userService.createUser(req.body);

    res.status(201).json({
      message: 'アカウント申請が完了しました',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        approved: user.approved
      }
    });

  } catch (error) {

    console.error(error);

    res.status(400).json({
      message: error.message
    });
  }
};



// ログイン機能
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send(
        'メールアドレスとパスワードを入力してください。' +
        '<p><a href="/api/users/login">ログイン画面へ戻る</a></p>'
      );
    }

    const user = await userService.loginUser(email, password);

    // ログイン状態を保存
    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    // セッションを保存してからホーム画面へ移動
    req.session.save((err) => {
      if (err) {
        console.error('セッション保存エラー:', err);
        return res.status(500).send('ログイン処理に失敗しました');
      }

      return res.redirect('/');
    });

  } catch (error) {
    console.error('ログインエラー:', error);

    res.status(401).send(
      'ログインに失敗しました。メールアドレスとパスワードを確認してください。' +
      '<p><a href="/api/users/login">ログイン画面へ戻る</a></p>'
    );
  }
};


exports.createTeacher = async (req, res) => {
  try {
    const teacher = await userService.createTeacher(req.body);

    res.status(201).json({
      message: '先生アカウントを作成しました',
      teacher
    });
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};



/**
 * 先生向け：承認待ちの生徒一覧画面
 */
exports.pendingStudents = (req, res) => {
  try {
    const students = userService.getPendingStudents();

    res.render('teacher/applications', {
      students
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('申請一覧の取得に失敗しました');
  }
};

/**
 * 先生向け：生徒を承認する
 */
exports.approveStudent = (req, res) => {
  try {
    const student = userService.approveStudent(req.params.id);

    res.json({
      message: `${student.name} さんを承認しました`,
      student
    });
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};
