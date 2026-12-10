const express = require('express');
const multer = require('multer');
const path = require('path');

const matchingController = require('../controllers/matching.controller');
const requireStudent = require('../middleware/require-student');

const router = express.Router();

const allowedExtensions = new Set([
  '.pdf',
  '.doc', '.docx',
  '.ppt', '.pptx',
  '.xls', '.xlsx',
  '.csv', '.txt',
  '.png', '.jpg', '.jpeg'
]);

const upload = multer({
  storage: multer.memoryStorage(),
  defParamCharset: 'utf8',
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5
  },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(extension)) {
      return callback(new Error('対応していないファイル形式です'));
    }
    callback(null, true);
  }
});

function handlePostFiles(req, res, next) {
  upload.array('attachments', 5)(req, res, error => {
    if (error) {
      return res.status(400).type('text/plain').send(
        `ファイルのアップロードに失敗しました: ${error.message}`
      );
    }
    next();
  });
}

router.get('/', requireStudent, matchingController.index);
router.post('/groups', requireStudent, matchingController.createGroup);
router.post(
  '/groups/:groupId/join',
  requireStudent,
  matchingController.joinGroup
);
router.get(
  '/students/:studentId',
  requireStudent,
  matchingController.studentProfile
);
router.get(
  '/groups/:groupId',
  requireStudent,
  matchingController.group
);
router.post(
  '/groups/:groupId/posts',
  requireStudent,
  handlePostFiles,
  matchingController.createPost
);
router.get(
  '/groups/:groupId/files/:fileId',
  requireStudent,
  matchingController.groupFile
);

module.exports = router;
