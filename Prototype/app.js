const express = require('express');
const path = require('path');
const fs = require('fs');
const session = require('express-session');
require('dotenv').config();

const searchRoutes = require('./src/routes/search.routes');
const userRoutes = require('./src/routes/user.routes');
const paperRoutes = require('./src/routes/paper.routes');
const matchingRoutes = require('./src/routes/matching.routes');
const matchingService = require('./src/services/matching.service');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src', 'views'));

// RenderのHTTPSプロキシを信頼する
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ログイン状態を管理するセッション
app.use(session({
  secret: process.env.SESSION_SECRET ||
    'local-development-secret-change-this',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60
  }
}));

// ログイン中のユーザー情報をEJSで使えるようにする
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

app.use('/users', userRoutes);

// 論文データ・添付ファイルはログイン済みの利用者だけに配信
app.use(
  '/contentdata',
  (req, res, next) => {
    if (!req.session || !req.session.user) {
      return res.status(401).send('ログインしてください');
    }
    next();
  },
  express.static(path.join(__dirname, 'public', 'contentdata'))
);

// CSSや画面用画像など、通常の公開ファイル
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
  const user = req.session.user;
  if (!user || user.role !== 'student') {
    res.locals.accountResearchFields = [];
    return next();
  }

  try {
    res.locals.accountResearchFields =
      matchingService.getResearchFields(user.id);
    next();
  } catch (error) {
    console.error('アカウント分野の取得エラー:', error);
    res.status(500).send('アカウント情報を取得できませんでした');
  }
});

app.get('/images/snapse-logo.png', (req, res, next) => {
  res.sendFile(path.join(__dirname, '..', 'Designer.png'), error => {
    if (error) {
      next(error);
    }
  });
});

// ログイン・生徒登録はログイン前でも利用できる
app.use((req, res, next) => {
  const publicPaths = [
    '/api/users/login',
    '/api/users/register',
    '/search'
  ];

  if (
    publicPaths.includes(req.path) ||
    (req.path === '/' && req.method === 'GET')
  ) {
    return next();
  }

  if (!req.session || !req.session.user) {
    return res.redirect('/api/users/login');
  }

  next();
});

// 論文データを読み込み、公開済みの論文だけを返す
const paperDataPath = path.join(
  __dirname,
  'public',
  'contentdata',
  'paper.json'
);

function getApprovedPapers() {
  if (!fs.existsSync(paperDataPath)) {
    return [];
  }

  const papers = JSON.parse(fs.readFileSync(paperDataPath, 'utf8'));

  return papers
    // approved:false は承認待ちなので表示しない。
    // approvedが未設定の古いデータは、従来の検索機能と同じ扱いで表示する。
    .filter(paper => paper.approved === true || paper.approved === undefined)
    .sort((a, b) => {
      const dateA = a.approvedAt
        ? new Date(a.approvedAt).getTime()
        : new Date(Number(a.year) || 2000, 0, 1).getTime();

      const dateB = b.approvedAt
        ? new Date(b.approvedAt).getTime()
        : new Date(Number(b.year) || 2000, 0, 1).getTime();

      return dateB - dateA;
    });
}

function renderHome(res, randomPaper = null) {
  try {
    const approvedPapers = getApprovedPapers();

    res.render('search/index', {
      title: 'SNAPSE | 探究論文ライブラリ',
      recentPapers: approvedPapers.slice(0, 5),
      randomPaper
    });
  } catch (error) {
    console.error('トップページの論文読み込みエラー:', error);
    res.status(500).send('論文データの読み込みに失敗しました');
  }
}

// ルート設定
app.use('/', searchRoutes);
app.use('/api/users', userRoutes);
app.use('/papers', paperRoutes);
app.use('/matching', matchingRoutes);

// トップページ：新着論文を表示
app.get('/', (req, res) => {
  if (!req.session.user) {
    return res.render('register/register', {
      researchCategories: matchingService.RESEARCH_CATEGORIES,
      otherCategory: matchingService.OTHER_CATEGORY
    });
  }

  renderHome(res);
});

// ランダム論文：承認済みの論文から1件選ぶ
app.get('/papers/random', (req, res) => {
  try {
    const papers = getApprovedPapers();

    if (papers.length === 0) {
      return renderHome(res);
    }

    const randomIndex = Math.floor(Math.random() * papers.length);
    renderHome(res, papers[randomIndex]);
  } catch (error) {
    console.error('ランダム論文の取得エラー:', error);
    res.status(500).send('ランダム論文の取得に失敗しました');
  }
});

// 公開済み論文の詳細
app.get('/papers/:id', (req, res) => {
  try {
    const paper = getApprovedPapers().find(
      item => String(item.id) === req.params.id
    );

    if (!paper) {
      return res.status(404).send('公開された論文が見つかりません');
    }

    let submitter = null;
    if (paper.submittedBy != null) {
      submitter = db.prepare(`
        SELECT id, name
        FROM users
        WHERE id = ?
          AND role = 'student'
          AND approved = 1
      `).get(Number(paper.submittedBy));
    }

    const contentRoot = path.resolve(path.dirname(paperDataPath));
    const paperDirectory = path.resolve(contentRoot, String(paper.id));

    if (!paperDirectory.startsWith(contentRoot + path.sep)) {
      return res.status(404).send('公開された論文が見つかりません');
    }

    const fileNames = new Map(
      (Array.isArray(paper.files) ? paper.files : [])
        .filter(file =>
          file && typeof file.storedName === 'string'
        )
        .map(file => [file.storedName, file.originalName])
    );

    // Older records may not store attachment metadata, so use the published directory.
    const files = fs.existsSync(paperDirectory)
      ? fs.readdirSync(paperDirectory, { withFileTypes: true })
        .filter(entry => entry.isFile())
        .map(entry => ({
          storedName: entry.name,
          originalName: fileNames.get(entry.name) || entry.name
        }))
      : [];

    res.render('paper/detail', { paper, files, submitter });
  } catch (error) {
    console.error('論文詳細の表示エラー:', error);
    res.status(500).send('論文詳細の表示に失敗しました');
  }
});

app.listen(PORT, () => {
  console.log(`サーバー起動: ポート ${PORT}`);
});
