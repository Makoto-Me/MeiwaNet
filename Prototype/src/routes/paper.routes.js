const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();

const paperController = require('../controllers/paper.controller');

// 添付を許可するファイル形式
const allowedExtensions = new Set([
  '.pdf',
  '.doc', '.docx',
  '.ppt', '.pptx',
  '.xls', '.xlsx',
  '.csv', '.txt',
  '.png', '.jpg', '.jpeg'
]);

// ファイルはメモリ上で受け取り、承認前はprivateフォルダに保存する
const upload = multer({
  storage: multer.memoryStorage(),
  defParamCharset: 'utf8',
  limits: {
    fileSize: 10 * 1024 * 1024, // 1ファイル最大10MB
    files: 5                     // 最大5ファイル
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    if (!allowedExtensions.has(ext)) {
      return cb(new Error('対応していないファイル形式です'));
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

// 複数ファイルのアップロード時のエラー処理
function handleUpload(req, res, next) {
  upload.array('paperFiles', 5)(req, res, (err) => {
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

// 先生：承認待ち論文の添付ファイルを確認
router.get(
  '/applications/:id/files/:filename',
  requireTeacher,
  paperController.viewPendingFile
);

// 先生：論文を承認しない
router.post(
  '/applications/:id/reject',
  requireTeacher,
  paperController.rejectPaper
);

// 生徒が自分の提出履歴を確認する
router.get('/my-papers', requireStudent, paperController.myPapers);

module.exports = router;
