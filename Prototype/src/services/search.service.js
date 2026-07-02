const searchModel = require('../models/search.model');

// キーワードが空なら検索せず、あれば model に検索を依頼する
exports.searchPapers = async (keyword) => {
  if (!keyword || !keyword.trim()) {
    return [];
  }

  return await searchModel.findByKeyword(keyword.trim());
};
