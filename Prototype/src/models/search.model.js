
const fs = require('fs');
const path = require('path');

const dataPath = path.join(
  __dirname,
  '../../public/contentdata/paper.json'
);

const contentDir = path.join(
  __dirname,
  '../../public/contentdata'
);

exports.findByKeyword = async (keyword) => {
  // 毎回JSONを読み直し、最新の承認状態を反映する
  const papers = JSON.parse(
    fs.readFileSync(dataPath, 'utf8')
  );

  // 承認待ちの論文を検索対象から除外する
  // approvedがない既存の論文は、今までどおり表示する
  const approvedPapers = papers.filter(
    paper => paper.approved !== false && paper.approved !== 0
  );

  const searchWords = String(keyword || '')
    .toLowerCase()
    .split(/\s+/)
    .filter(word => word !== '');

  const results = approvedPapers.filter(paper => {
    const title = String(paper.title || '').toLowerCase();
    const abstract = String(paper.abstract || '').toLowerCase();
    const journal = String(paper.journal || '').toLowerCase();

    return searchWords.every(word =>
      title.includes(word) ||
      abstract.includes(word) ||
      journal.includes(word)
    );
  });

  // 公開済み論文のファイル一覧を取得する
  results.forEach(paper => {
    const folder = path.join(
      contentDir,
      String(paper.id)
    );

    if (fs.existsSync(folder)) {
      paper.files = fs.readdirSync(folder);
    } else {
      paper.files = [];
    }
  });

  return results;
};
