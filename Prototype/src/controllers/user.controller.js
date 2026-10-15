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


//ログイン機能

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'メールアドレスとパスワードを入力してください'
      });
    }

    const user = await userService.loginUser(email, password);

    // ログイン状態を保存
    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    res.json({
      message: 'ログインしました',
      user: req.session.user
    });
  } catch (error) {
    res.status(401).json({
      message: error.message
    });
  }
};
