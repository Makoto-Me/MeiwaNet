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

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ログイン状態を管理するセッション
app.use(session({
  secret: process.env.SESSION_SECRET || 'local-development-secret-change-this',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: 1000 * 60 * 60
  }
}));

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
  console.log(`http://localhost:${PORT}`);
});