const express = require('express');
const path = require('path');
require('dotenv').config();

const searchRoutes = require('./src/routes/search.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src','views'));
app.use(express.static(path.join(__dirname,'public')));
app.use(express.urlencoded({ extended: true }));

app.use('/', searchRoutes);

app.get('/', (req, res) => {
  res.render('search/index', { title: '明附中の論文置き場' });
});

/*app.get('/search',(req,res) => {
  res.send("検索画面にきました");
});*/

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});
