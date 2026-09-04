const papers = require('../../public/data/paper.json');

exports.findByKeyword = async (keyword) => {
return papers.filter(
paper =>
paper.title.includes(keyword) || paper.abstract.includes(keyword) || paper.journal.includes(keyword));
};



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

*/