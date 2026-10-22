
const express = require('express');
const path = require('path');
const session = require('express-session');
require('dotenv').config();

const searchRoutes = require('./src/routes/search.routes');
const userRoutes = require('./src/routes/user.routes');
const paperRoutes = require('./src/routes/paper.routes');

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

// 論文データ・PDFはログイン済みの利用者だけに配信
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
// contentdataへのアクセスは上のミドルウェアで先に確認する
app.use(express.static(path.join(__dirname, 'public')));

// ログイン・生徒登録はログイン前でも利用できる
app.use((req, res, next) => {
  const publicPaths = [
    '/api/users/login',
    '/api/users/register'
  ];

  if (publicPaths.includes(req.path)) {
    return next();
  }

  if (!req.session || !req.session.user) {
    return res.redirect('/api/users/login');
  }

  next();
});

// ルート設定
app.use('/', searchRoutes);
app.use('/api/users', userRoutes);
app.use('/papers', paperRoutes);

app.get('/', (req, res) => {
  res.render('search/index', {
    title: '明附中の論文置き場'
  });
});

app.listen(PORT, () => {
  console.log(`サーバー起動: ポート ${PORT}`);
});
