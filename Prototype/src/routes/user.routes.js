const express = require('express');

const router = express.Router();

const userController = require('../controllers/user.controller');

// 登録処理
router.post('/register', userController.register);

// 登録画面
router.get('/register', (req, res) => {
  res.render('register/register');
});

module.exports = router;