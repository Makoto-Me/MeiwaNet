const express = require('express');
const path = require('path');
require('dotenv').config();

const searchRoutes = require('./routes/search.routes');

const app = express();
const PORT = process.env.PORT || 3000;

const userRoutes = require('./src/routes/user.routes');

const session = require('express-session');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.urlencoded({ extended: true }));
app.use('/users', userRoutes);
app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'local-development-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: 1000 * 60 * 60
  }
}));

app.get('/', (req, res) => {
  res.render('search/index', { title: '論文検索サイト（仮）' });
});

app.use('/', searchRoutes);

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});
