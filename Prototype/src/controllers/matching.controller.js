const matchingService = require('../services/matching.service');

function renderMatchingPage(req, res, errorMessage) {
  const userId = req.session.user.id;
  const researchFields = matchingService.getResearchFields(userId);

  res.render('matching/index', {
    researchFields,
    matches: matchingService.getMatches(userId),
    groups: matchingService.getGroups(userId),
    joinableGroups: matchingService.getJoinableGroups(userId),
    errorMessage
  });
}

exports.index = (req, res) => {
  try {
    renderMatchingPage(req, res, req.query.error || '');
  } catch (error) {
    console.error('マッチング画面の表示エラー:', error);
    res.status(500).send('マッチング画面を表示できませんでした');
  }
};

exports.createGroup = (req, res) => {
  try {
    const groupId = matchingService.createGroup(
      req.session.user.id,
      req.body.name,
      req.body.memberIds
    );
    res.redirect(`/matching/groups/${groupId}`);
  } catch (error) {
    if (!(error instanceof matchingService.MatchingValidationError)) {
      console.error('グループ作成エラー:', error);
      return res.redirect(
        '/matching?error=' +
        encodeURIComponent('グループを作成できませんでした')
      );
    }
    res.redirect(`/matching?error=${encodeURIComponent(error.message)}`);
  }
};

exports.joinGroup = (req, res) => {
  try {
    matchingService.joinGroup(
      req.session.user.id,
      req.params.groupId
    );
    res.redirect(`/matching/groups/${req.params.groupId}`);
  } catch (error) {
    if (!(error instanceof matchingService.MatchingValidationError)) {
      console.error('グループ参加エラー:', error);
      return res.redirect(
        '/matching?error=' +
        encodeURIComponent('グループに参加できませんでした')
      );
    }
    res.redirect(`/matching?error=${encodeURIComponent(error.message)}`);
  }
};

exports.group = (req, res) => {
  try {
    const group = matchingService.getGroup(
      req.session.user.id,
      req.params.groupId
    );

    if (!group) {
      return res.status(404).send('グループが見つからないか、閲覧できません');
    }

    res.render('matching/group', { group });
  } catch (error) {
    console.error('グループ画面の表示エラー:', error);
    res.status(500).send('グループを表示できませんでした');
  }
};

exports.createPost = (req, res) => {
  try {
    const postId = matchingService.createPost(
      req.session.user.id,
      req.params.groupId,
      req.body.body,
      req.files
    );

    if (!postId) {
      return res.status(404).send('グループが見つからないか、投稿できません');
    }

    res.redirect(`/matching/groups/${req.params.groupId}`);
  } catch (error) {
    console.error('グループ投稿エラー:', error);
    if (error instanceof matchingService.MatchingValidationError) {
      return res.status(400).type('text/plain').send(error.message);
    }
    res.status(500).send('投稿を保存できませんでした');
  }
};

exports.studentProfile = (req, res) => {
  try {
    const profile = matchingService.getStudentProfile(
      req.session.user.id,
      req.params.studentId
    );

    if (!profile) {
      return res.status(404).send('生徒アカウントが見つかりません');
    }

    res.render('author/profile', { profile });
  } catch (error) {
    console.error('生徒プロフィールの表示エラー:', error);
    res.status(500).send('プロフィールを表示できませんでした');
  }
};

exports.groupFile = (req, res) => {
  try {
    const file = matchingService.getGroupFile(
      req.session.user.id,
      req.params.groupId,
      req.params.fileId
    );

    if (!file) {
      return res.status(404).send('ファイルが見つからないか、閲覧できません');
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.download(file.filePath, file.originalName, error => {
      if (error && !res.headersSent) {
        console.error('グループファイルの取得エラー:', error);
        res.status(500).send('ファイルを取得できませんでした');
      }
    });
  } catch (error) {
    console.error('グループファイルの取得エラー:', error);
    res.status(500).send('ファイルを取得できませんでした');
  }
};
