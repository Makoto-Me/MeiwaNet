
const fs = require('fs');
const path = require('path');

// データの保存場所
const dataPath = path.join(
  __dirname,
  '../../public/contentdata/paper.json'
);

// 承認前のPDFを保存する場所（publicの外）
const pendingDir = path.join(
  __dirname,
  '../../private/pending-papers'
);

const publicDir = path.join(
  __dirname,
  '../../public/contentdata'
);

// 論文データを読み込む
function readPapers() {
  if (!fs.existsSync(dataPath)) {
    return [];
  }

  const data = fs.readFileSync(dataPath, 'utf8');
  return JSON.parse(data);
}

// 論文データを保存する
function savePapers(papers) {
  fs.writeFileSync(
    dataPath,
    JSON.stringify(papers, null, 2),
    'utf8'
  );
}

// 次の論文IDを決める
function getNextId(papers) {
  let id = 1;

  while (
    papers.some(paper => String(paper.id) === String(id)) ||
    fs.existsSync(path.join(publicDir, String(id))) ||
    fs.existsSync(path.join(pendingDir, String(id)))
  ) {
    id++;
  }

  return String(id);
}

// 生徒が論文を提出する
exports.submitPaper = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send('PDFファイルを選択してください');
    }

    // PDFファイルか確認する
    if (req.file.buffer.subarray(0, 5).toString() !== '%PDF-') {
      return res.status(400).send('正しいPDFファイルを選択してください');
    }

    const title = String(req.body.title || '').trim();
    const journal = String(req.body.journal || '').trim();
    const abstract = String(req.body.abstract || '').trim();
    const year = Number(req.body.year);

    if (
      !title ||
      !journal ||
      !abstract ||
      !Number.isInteger(year) ||
      year < 1900 ||
      year > 2100
    ) {
      return res.status(400).send('入力内容を確認してください');
    }

    const papers = readPapers();
    const id = getNextId(papers);

    // 承認前のPDFを非公開フォルダに保存
    const saveDir = path.join(pendingDir, id);
    fs.mkdirSync(saveDir, { recursive: true });

    fs.writeFileSync(
      path.join(saveDir, 'paper.pdf'),
      req.file.buffer,
      { flag: 'wx' }
    );

    papers.push({
      id,
      title,
      journal,
      year,
      abstract,
      approved: false,
      submittedBy: req.session.user.id
    });

    try {
      savePapers(papers);
    } catch (error) {
      fs.rmSync(saveDir, { recursive: true, force: true });
      throw error;
    }

    res.send(
      '論文を提出しました。先生の承認をお待ちください。' +
      '<p><a href="/">トップページへ戻る</a></p>'
    );
  } catch (error) {
    console.error('論文提出エラー:', error);
    res.status(500).send('論文の提出中にエラーが発生しました');
  }
};

// 先生が承認待ちの論文を確認する
exports.pendingPapers = (req, res) => {
  try {
    const papers = readPapers().filter(
      paper => paper.approved === false
    );

    res.render('teacher/paper-applications', { papers });
  } catch (error) {
    console.error('論文一覧エラー:', error);
    res.status(500).send('論文一覧の表示に失敗しました');
  }
};

// 先生が論文を承認する
exports.approvePaper = (req, res) => {
  try {
    const papers = readPapers();

    const paper = papers.find(
      item => String(item.id) === String(req.params.id)
    );

    if (!paper || paper.approved !== false) {
      return res.status(404).send('承認待ちの論文が見つかりません');
    }

    const sourceDir = path.join(pendingDir, String(paper.id));
    const destinationDir = path.join(publicDir, String(paper.id));

    if (!fs.existsSync(path.join(sourceDir, 'paper.pdf'))) {
      return res.status(404).send('提出されたPDFが見つかりません');
    }

    if (fs.existsSync(destinationDir)) {
      return res.status(409).send('保存先のフォルダがすでに存在します');
    }

    // 承認後に初めて公開フォルダへ移動
    fs.renameSync(sourceDir, destinationDir);
    paper.approved = true;

    try {
      savePapers(papers);
    } catch (error) {
      paper.approved = false;
      fs.renameSync(destinationDir, sourceDir);
      throw error;
    }

    res.redirect('/papers/applications');
  } catch (error) {
    console.error('論文承認エラー:', error);
    res.status(500).send('論文の承認中にエラーが発生しました');
  }
};
