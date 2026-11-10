const fs = require('fs');
const path = require('path');

// データの保存場所
const dataPath = path.join(
  __dirname,
  '../../public/contentdata/paper.json'
);

// 承認前のファイルを保存する場所（publicの外）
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
  fs.mkdirSync(path.dirname(dataPath), { recursive: true });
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

// ファイルの中身が拡張子に合っているかを簡易確認する
function hasValidFileSignature(file) {
  const ext = path.extname(file.originalname).toLowerCase();
  const buffer = file.buffer;

  if (ext === '.pdf') {
    return buffer.subarray(0, 5).toString() === '%PDF-';
  }

  if (ext === '.png') {
    return buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])
    );
  }

  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer.length >= 3 &&
      buffer[0] === 0xFF &&
      buffer[1] === 0xD8 &&
      buffer[2] === 0xFF;
  }

  // docx・pptx・xlsxはZIP形式、古いOffice形式はOLE形式
  if (['.docx', '.pptx', '.xlsx'].includes(ext)) {
    return buffer.length >= 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4B;
  }

  if (['.doc', '.ppt', '.xls'].includes(ext)) {
    return buffer.subarray(0, 8).equals(
      Buffer.from([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1])
    );
  }

  // CSV・TXTはテキストとして扱い、バイナリらしいNULL文字を拒否
  if (ext === '.csv' || ext === '.txt') {
    return !buffer.includes(0);
  }

  return false;
}

// 利用者が付けたファイル名からパス部分を取り除く
function getSafeOriginalName(originalname) {
  return String(originalname || '')
    .replace(/\\/g, '/')
    .split('/')
    .pop()
    .replace(/[\u0000-\u001F]/g, '')
    .slice(0, 200);
}

// 生徒が論文を提出する
exports.submitPaper = (req, res) => {
  let saveDir;

  try {
    const files = req.files || [];

    if (files.length === 0) {
      return res.status(400).send('添付ファイルを1つ以上選択してください');
    }

    // 5ファイルまで、合計50MBまで
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    if (totalSize > 50 * 1024 * 1024) {
      return res.status(400).send('添付ファイルの合計は50MB以内にしてください');
    }

    for (const file of files) {
      if (!hasValidFileSignature(file)) {
        return res.status(400).send(
          'ファイルの内容が拡張子と一致しません: ' +
          getSafeOriginalName(file.originalname)
        );
      }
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

    // 承認前のファイルはpublicの外に保存する
    saveDir = path.join(pendingDir, id);
    fs.mkdirSync(saveDir, { recursive: true });

    const savedFiles = files.map((file, index) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const storedName = `file-${index + 1}${ext}`;

      fs.writeFileSync(
        path.join(saveDir, storedName),
        file.buffer,
        { flag: 'wx' }
      );

      return {
        originalName: getSafeOriginalName(file.originalname),
        storedName,
        size: file.size
      };
    });

    papers.push({
      id,
      title,
      journal,
      year,
      abstract,
      files: savedFiles,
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
    if (saveDir && fs.existsSync(saveDir)) {
      fs.rmSync(saveDir, { recursive: true, force: true });
    }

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

    // 新方式の複数ファイルと、旧方式のpaper.pdfの両方に対応
    const hasNewFiles = Array.isArray(paper.files) &&
      paper.files.length > 0 &&
      paper.files.every(file =>
        typeof file.storedName === 'string' &&
        fs.existsSync(path.join(sourceDir, file.storedName))
      );
    const hasLegacyPdf = fs.existsSync(path.join(sourceDir, 'paper.pdf'));

    if (!hasNewFiles && !hasLegacyPdf) {
      return res.status(404).send('提出されたファイルが見つかりません');
    }

    if (fs.existsSync(destinationDir)) {
      return res.status(409).send('保存先のフォルダがすでに存在します');
    }

    // 承認後に初めて公開フォルダへ移動
    fs.renameSync(sourceDir, destinationDir);
    paper.approved = true;
    paper.approvedAt = new Date().toISOString();


    try {
      savePapers(papers);
    } catch (error) {
      paper.approved = false;
      delete paper.approvedAt;
      fs.renameSync(destinationDir, sourceDir);
      throw error;
    }

    res.redirect('/papers/applications');
  } catch (error) {
    console.error('論文承認エラー:', error);
    res.status(500).send('論文の承認中にエラーが発生しました');
  }
};
