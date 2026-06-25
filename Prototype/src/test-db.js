const db = require('./config/db');

async function test() {
  try {
    const [rows] = await db.query('SELECT 1 + 1 AS result');
    console.log('接続成功！結果:', rows);
  } catch (err) {
    console.error('接続エラー:', err);
  }
}

test();
