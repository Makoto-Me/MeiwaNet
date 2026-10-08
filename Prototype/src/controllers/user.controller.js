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