const userService = require('../services/user.service');

exports.register = async (req, res) => {
  try {

    const user = await userService.createUser(req.body);

    res.status(201).json({
      message: 'アカウント申請が完了しました',
      user: {
        id: user.id,
        name: user.name,
        studentNumber: user.student_number,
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


//ログイン機能
exports.login = async (req, res) => {
  try {
    const { loginIdentifier, studentNumber, email, password } = req.body;
    const identifier = loginIdentifier || studentNumber || email;

    if (!identifier || !password) {
      return res.status(400).send(
        '生徒番号またはメールアドレスとパスワードを入力してください'
      );
    }

    const user = await userService.loginUser(identifier, password);

    // ログイン状態を保存
    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      studentNumber: user.student_number,
      role: user.role
    };

    // 役割ごとに移動先を変更
    if (user.role === 'admin') {
      return res.redirect('/');
    }

    if (user.role === 'teacher') {
      return res.redirect('/');
    }

    return res.redirect('/');
  } catch (error) {
    if (error.message === '先生の承認が完了していません') {
      return res.status(403).render('login/login', {
        errorMessage: '先生の承認が完了していないため、まだログインできません。'
      });
    }

    if (
      error.message !==
      '生徒番号・メールアドレスまたはパスワードが違います'
    ) {
      console.error('ログインエラー:', error);
    }

    return res.status(401).render('login/login', {
      errorMessage:
        '生徒番号またはメールアドレス、パスワードを確認してください。'
    });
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

/*先生向け：生徒を承認する*/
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
