const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');

// 生徒の登録画面
router.get('/register', (req, res) => {
  res.render('register/register');
});

// 生徒の登録処理
router.post('/register', userController.register);

// ログイン画面
router.get('/login', (req, res) => {
  res.render('login/login');
});

// ログイン処理
router.post('/login', userController.login);

module.exports = router;