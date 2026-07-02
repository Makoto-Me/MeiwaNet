const searchService = require('../services/search.service');

exports.search = async (req, res) => {
  const keyword = req.query.q || '';

  try {
    const results = await searchService.searchPapers(keyword);

    res.render('search/results', {
      title: '検索結果',
      keyword,
      results
    });
  } catch (err) {
    console.error('検索エラー:', err);
    res.status(500).send('検索中にエラーが発生しました');
  }
};
