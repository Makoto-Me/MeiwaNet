/*const fs = require('fs');
const path = require('path');
const papers = require('../../public/data/paper.json');



exports.findByKeyword = async (keyword) => {
return papers.filter(
paper =>
paper.title.includes(keyword) || paper.abstract.includes(keyword) || paper.journal.includes(keyword));
};

*/
const fs = require('fs');
const path = require('path');
const papers = require('../../public/data/paper.json');


exports.findByKeyword = async (keyword) => {

  const searchWord = String(keyword.toLowerCase());

  const results = papers.filter(
    paper =>
      paper.title.toLowerCase().includes(searchWord) ||
      paper.abstract.toLowerCase().includes(searchWord) ||
      paper.journal.toLowerCase().includes(searchWord)
  );

  results.forEach(paper => {

    const folder = path.join(
      __dirname,
      '../../public/data',
      paper.id
    );

    if (fs.existsSync(folder)) {
      paper.files = fs.readdirSync(folder);
    } else {
      paper.files = [];
    }
  });

  return results;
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