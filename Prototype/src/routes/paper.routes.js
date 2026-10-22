
const express = require('express');
const multer = require('multer');
const router = express.Router();

const paperController = require('../controllers/paper.controller');

// PDFをメモリ上で受け取る
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024 // 最大20MB
  },
  fileFilter: (req, file, cb) => {
    const path = require('path');
    const ext = path.extname(file.originalname).toLowerCase();

    if (ext !== '.pdf') {
      return cb(new Error('PDFファイルのみ提出できます'));
    }

    cb(null, true);
  }
});

// 生徒だけが利用できるチェック
function requireStudent(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).send('ログインしてください');
  }

  if (req.session.user.role !== 'student') {
    return res.status(403).send('生徒専用のページです');
  }

  next();
}

// 先生だけが利用できるチェック
function requireTeacher(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).send('ログインしてください');
  }

  if (req.session.user.role !== 'teacher') {
    return res.status(403).send('先生専用のページです');
  }

  next();
}

// PDFアップロード時のエラー処理
function handleUpload(req, res, next) {
  upload.single('paperFile')(req, res, (err) => {
    if (err) {
      return res.status(400).send(
        'ファイルのアップロードに失敗しました: ' + err.message
      );
    }

    next();
  });
}

// 生徒：論文提出画面
router.get('/submit', requireStudent, (req, res) => {
  res.render('student/submit');
});

// 生徒：論文提出処理
router.post(
  '/submit',
  requireStudent,
  handleUpload,
  paperController.submitPaper
);

// 先生：承認待ち論文の一覧
router.get(
  '/applications',
  requireTeacher,
  paperController.pendingPapers
);

// 先生：論文の承認
router.post(
  '/applications/:id/approve',
  requireTeacher,
  paperController.approvePaper
);

module.exports = router;
