const db = require('../config/db');



// papersテーブルから title または abstract にキーワードを含む論文を検索する

/*
exports.findByKeyword = async (keyword) => {
  return [
    {
      title: 'AI入門',
      journal: 'テスト',
      year: 2025,
      abstract: 'サンプルデータ'
    }
    ,
    {
      title: 'AI入門2',
      journal: 'テスト',
      year: 2025,
      abstract: 'サンプルデータ'
    }
  ];
};
*/
/*
exports.findByKeyword = async (keyword) => {
  const like = `%${keyword}%`;

  const [rows] = await db.query(
    `SELECT id, title, abstract, year, journal
     FROM papers
     WHERE title LIKE ? OR abstract LIKE ?
     ORDER BY year DESC
     LIMIT 50`,
    [like, like]
  );

  return rows;
};
*/