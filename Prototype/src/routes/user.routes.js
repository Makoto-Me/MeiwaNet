
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const matchingService = require('../services/matching.service');

console.log('user.routes.js を読み込みました');

// 管理者だけを通すチェック
function requireAdmin(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).send('ログインしてください');
  }

  if (req.session.user.role !== 'admin') {
    return res.status(403).send('管理者専用のページです');
  }

  next();
}

// 生徒の登録
router.get('/register', (req, res) => {
  res.render('register/register', {
    researchCategories: matchingService.RESEARCH_CATEGORIES,
    otherCategory: matchingService.OTHER_CATEGORY
  });
});
router.post('/register', userController.register);

// ログイン
router.get('/login', (req, res) => {
  res.render('login/login');
});
router.post('/login', userController.login);

router.post('/logout', (req, res) => {
  req.session.destroy(error => {
    if (error) {
      console.error('ログアウトエラー:', error);
      return res.status(500).send('ログアウトできませんでした');
    }

    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

// 管理者専用：先生アカウント作成画面
router.get('/admin/teachers', requireAdmin, (req, res) => {
  res.render('admin/teachers');
});

// 管理者専用：先生アカウント作成処理
router.post(
  '/admin/teachers',
  requireAdmin,
  userController.createTeacher
);



/**
 * 先生だけが利用できるようにする
 */
function requireTeacher(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).send('ログインしてください');
  }

  if (req.session.user.role !== 'teacher') {
    return res.status(403).send('先生専用のページです');
  }

  next();
}

// 先生専用：承認待ちの生徒一覧
router.get(
  '/teacher/applications',
  requireTeacher,
  userController.pendingStudents
);

// 先生専用：生徒の承認
router.post(
  '/teacher/applications/:id/approve',
  requireTeacher,
  userController.approveStudent
);



module.exports = router;