const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const db = require('../../database');
const {
  getSafeOriginalName,
  hasValidFileSignature
} = require('../utils/file-validation');

const RESEARCH_CATEGORIES = [
  '自然科学',
  '情報・工学',
  '医療・福祉',
  '環境・生物',
  '社会・地域',
  '教育・心理',
  '歴史・文化',
  '芸術・デザイン',
  '経済・国際'
];
const OTHER_CATEGORY = 'その他';
const MAX_GROUP_MEMBERS = 20;
const MAX_POST_LENGTH = 5000;
const MAX_POST_FILE_TOTAL = 50 * 1024 * 1024;
const groupFilesRoot = path.resolve(__dirname, '../../private/matching-files');

class MatchingValidationError extends Error {}

function normalizeField(value) {
  return value
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function parseResearchFields(selectedFields, otherField) {
  const submitted = Array.isArray(selectedFields)
    ? selectedFields
    : selectedFields == null
      ? []
      : [selectedFields];
  const selections = [...new Set(
    submitted.map(value => String(value).trim())
  )];

  if (
    selections.some(value =>
      value !== OTHER_CATEGORY && !RESEARCH_CATEGORIES.includes(value)
    )
  ) {
    throw new MatchingValidationError('選択された探究分野が正しくありません');
  }

  if (selections.length === 0) {
    throw new MatchingValidationError('探究分野を1つ以上選択してください');
  }

  const fields = selections.filter(value => value !== OTHER_CATEGORY);
  if (selections.includes(OTHER_CATEGORY)) {
    const customField = String(otherField || '')
      .normalize('NFKC')
      .trim()
      .replace(/\s+/g, ' ');

    if (!customField) {
      throw new MatchingValidationError(
        '「その他」を選んだ場合は分野を入力してください'
      );
    }

    if (customField.length > 80) {
      throw new MatchingValidationError(
        'その他の分野は80文字以内で入力してください'
      );
    }

    fields.push(customField);
  }

  const uniqueFields = new Map();
  for (const value of fields) {
    const normalizedValue = normalizeField(value);
    if (!uniqueFields.has(normalizedValue)) {
      uniqueFields.set(normalizedValue, {
        fieldValue: value,
        normalizedValue
      });
    }
  }

  return [...uniqueFields.values()];
}

function saveResearchFields(userId, fields) {
  const replaceFields = db.transaction(() => {
    db.prepare(`
      DELETE FROM user_research_fields
      WHERE user_id = ?
    `).run(userId);

    const insertField = db.prepare(`
      INSERT INTO user_research_fields (
        user_id,
        field_value,
        normalized_value
      )
      VALUES (?, ?, ?)
    `);

    for (const field of fields) {
      insertField.run(userId, field.fieldValue, field.normalizedValue);
    }
  });

  replaceFields();
}

function getResearchFields(userId) {
  return db.prepare(`
    SELECT field_value
    FROM user_research_fields
    WHERE user_id = ?
    ORDER BY rowid
  `).all(userId).map(row => row.field_value);
}

function getMatches(userId) {
  const ownFields = new Set(
    db.prepare(`
      SELECT field_value
      FROM user_research_fields
      WHERE user_id = ?
    `).all(userId).map(row => normalizeField(row.field_value))
  );

  if (ownFields.size === 0) {
    return [];
  }

  const rows = db.prepare(`
    SELECT
      users.id,
      users.name,
      candidate_fields.field_value AS candidate_field
    FROM users
    JOIN user_research_fields AS candidate_fields
      ON candidate_fields.user_id = users.id
    WHERE users.id != ?
      AND users.role = 'student'
      AND users.approved = 1
    ORDER BY users.name, candidate_fields.field_value
  `).all(userId);

  const matches = new Map();
  for (const row of rows) {
    const normalizedCandidate = normalizeField(row.candidate_field);
    if (!ownFields.has(normalizedCandidate)) {
      continue;
    }

    if (!matches.has(row.id)) {
      matches.set(row.id, {
        id: row.id,
        name: row.name,
        matchedFields: []
      });
    }
    const match = matches.get(row.id);
    if (!match.matchedFields.includes(row.candidate_field)) {
      match.matchedFields.push(row.candidate_field);
    }
  }

  return [...matches.values()];
}

function getGroups(userId) {
  return db.prepare(`
    SELECT
      groups.id,
      groups.name,
      groups.created_at,
      COUNT(DISTINCT members.user_id) AS member_count,
      COUNT(DISTINCT posts.id) AS post_count
    FROM research_groups AS groups
    JOIN research_group_members AS own_membership
      ON own_membership.group_id = groups.id
      AND own_membership.user_id = ?
    JOIN research_group_members AS members
      ON members.group_id = groups.id
    LEFT JOIN research_group_posts AS posts
      ON posts.group_id = groups.id
    GROUP BY groups.id
    ORDER BY groups.created_at DESC, groups.id DESC
  `).all(userId);
}

function getJoinableGroups(userId) {
  return db.prepare(`
    SELECT
      groups.id,
      groups.name,
      groups.created_at,
      creator.name AS creator_name,
      COUNT(DISTINCT members.user_id) AS member_count,
      COUNT(DISTINCT posts.id) AS post_count
    FROM research_groups AS groups
    JOIN users AS creator
      ON creator.id = groups.created_by
    LEFT JOIN research_group_members AS members
      ON members.group_id = groups.id
    LEFT JOIN research_group_posts AS posts
      ON posts.group_id = groups.id
    WHERE NOT EXISTS (
      SELECT 1
      FROM research_group_members AS own_membership
      WHERE own_membership.group_id = groups.id
        AND own_membership.user_id = ?
    )
    GROUP BY groups.id
    ORDER BY groups.created_at DESC, groups.id DESC
  `).all(userId);
}

function joinGroup(userId, groupId) {
  const normalizedUserId = Number(userId);
  const normalizedGroupId = Number(groupId);
  if (
    !Number.isSafeInteger(normalizedUserId) ||
    normalizedUserId <= 0 ||
    !Number.isSafeInteger(normalizedGroupId) ||
    normalizedGroupId <= 0
  ) {
    throw new MatchingValidationError('グループが見つかりません');
  }

  const join = db.transaction(() => {
    const student = db.prepare(`
      SELECT id
      FROM users
      WHERE id = ?
        AND role = 'student'
        AND approved = 1
    `).get(normalizedUserId);
    if (!student) {
      throw new MatchingValidationError(
        '承認済みの生徒アカウントでログインしてください'
      );
    }

    const group = db.prepare(`
      SELECT id
      FROM research_groups
      WHERE id = ?
    `).get(normalizedGroupId);
    if (!group) {
      throw new MatchingValidationError('グループが見つかりません');
    }

    db.prepare(`
      INSERT OR IGNORE INTO research_group_members (group_id, user_id)
      VALUES (?, ?)
    `).run(normalizedGroupId, normalizedUserId);
  });

  join();
}

function parseMemberIds(memberIds, ownerId) {
  const submitted = Array.isArray(memberIds)
    ? memberIds
    : memberIds == null
      ? []
      : [memberIds];
  const ids = [...new Set(submitted.map(Number))];

  if (
    ids.length === 0 ||
    ids.length > MAX_GROUP_MEMBERS ||
    ids.some(id => !Number.isSafeInteger(id) || id <= 0 || id === ownerId)
  ) {
    throw new MatchingValidationError(
      'グループに追加するメンバーを選択してください（最大20人）'
    );
  }

  return ids;
}

function createGroup(ownerId, name, memberIds) {
  const normalizedOwnerId = Number(ownerId);
  const groupName = String(name || '').trim();

  if (!Number.isSafeInteger(normalizedOwnerId) || normalizedOwnerId <= 0) {
    throw new MatchingValidationError('ログイン情報を確認できません');
  }
  if (!groupName || groupName.length > 100) {
    throw new MatchingValidationError('グループ名は1〜100文字で入力してください');
  }

  const selectedIds = parseMemberIds(memberIds, normalizedOwnerId);
  const create = db.transaction(() => {
    const owner = db.prepare(`
      SELECT id
      FROM users
      WHERE id = ?
        AND role = 'student'
        AND approved = 1
    `).get(normalizedOwnerId);

    if (!owner || getResearchFields(normalizedOwnerId).length === 0) {
      throw new MatchingValidationError(
        '探究分野を登録してからグループを作成してください'
      );
    }

    const matchingStudent = db.prepare(`
      SELECT users.id
      FROM users
      JOIN user_research_fields AS their_fields
        ON their_fields.user_id = users.id
      JOIN user_research_fields AS own_fields
        ON own_fields.user_id = ?
        AND own_fields.normalized_value = their_fields.normalized_value
      WHERE users.id = ?
        AND users.role = 'student'
        AND users.approved = 1
      LIMIT 1
    `);

    for (const memberId of selectedIds) {
      if (!matchingStudent.get(normalizedOwnerId, memberId)) {
        throw new MatchingValidationError(
          '選択したメンバーはマッチング候補ではありません'
        );
      }
    }

    const result = db.prepare(`
      INSERT INTO research_groups (name, created_by)
      VALUES (?, ?)
    `).run(groupName, normalizedOwnerId);
    const groupId = Number(result.lastInsertRowid);
    const addMember = db.prepare(`
      INSERT INTO research_group_members (group_id, user_id)
      VALUES (?, ?)
    `);

    addMember.run(groupId, normalizedOwnerId);
    for (const memberId of selectedIds) {
      addMember.run(groupId, memberId);
    }

    return groupId;
  });

  return create();
}

function getGroup(userId, groupId) {
  const normalizedGroupId = Number(groupId);
  const group = db.prepare(`
    SELECT groups.id, groups.name, groups.created_at
    FROM research_groups AS groups
    JOIN research_group_members AS membership
      ON membership.group_id = groups.id
      AND membership.user_id = ?
    WHERE groups.id = ?
  `).get(userId, normalizedGroupId);

  if (!group) {
    return null;
  }

  const members = db.prepare(`
    SELECT users.id, users.name
    FROM research_group_members AS membership
    JOIN users ON users.id = membership.user_id
    WHERE membership.group_id = ?
    ORDER BY users.name
  `).all(normalizedGroupId);

  const posts = db.prepare(`
    SELECT
      posts.id,
      posts.body,
      posts.created_at,
      users.name AS author_name
    FROM research_group_posts AS posts
    JOIN users ON users.id = posts.author_id
    WHERE posts.group_id = ?
    ORDER BY posts.created_at DESC, posts.id DESC
  `).all(normalizedGroupId);

  const getFiles = db.prepare(`
    SELECT id, original_name, size
    FROM research_group_files
    WHERE post_id = ?
    ORDER BY id
  `);

  return {
    ...group,
    members,
    posts: posts.map(post => ({
      ...post,
      files: getFiles.all(post.id)
    }))
  };
}

function createPost(userId, groupId, body, files) {
  const normalizedGroupId = Number(groupId);
  const message = String(body || '').trim();
  const attachments = Array.isArray(files) ? files : [];

  if (message.length > MAX_POST_LENGTH) {
    throw new MatchingValidationError('投稿は5000文字以内で入力してください');
  }
  if (!message && attachments.length === 0) {
    throw new MatchingValidationError(
      '本文または共有ファイルを入力してください'
    );
  }

  const totalSize = attachments.reduce((total, file) => total + file.size, 0);
  if (totalSize > MAX_POST_FILE_TOTAL) {
    throw new MatchingValidationError('ファイルの合計は50MB以内にしてください');
  }
  for (const file of attachments) {
    if (!hasValidFileSignature(file)) {
      throw new MatchingValidationError(
        `ファイルの内容が拡張子と一致しません: ${getSafeOriginalName(file.originalname)}`
      );
    }
  }

  const isMember = db.prepare(`
    SELECT 1
    FROM research_group_members
    WHERE group_id = ? AND user_id = ?
  `).get(normalizedGroupId, userId);

  if (!isMember) {
    return null;
  }

  const groupDirectory = path.resolve(groupFilesRoot, String(normalizedGroupId));
  if (!groupDirectory.startsWith(groupFilesRoot + path.sep)) {
    throw new Error('グループの保存先が正しくありません');
  }

  const writtenFiles = [];
  try {
    const save = db.transaction(() => {
      const postResult = db.prepare(`
        INSERT INTO research_group_posts (group_id, author_id, body)
        VALUES (?, ?, ?)
      `).run(normalizedGroupId, userId, message);
      const postId = Number(postResult.lastInsertRowid);
      const insertFile = db.prepare(`
        INSERT INTO research_group_files (
          post_id,
          stored_name,
          original_name,
          size
        )
        VALUES (?, ?, ?, ?)
      `);

      for (const file of attachments) {
        const ext = path.extname(file.originalname).toLowerCase();
        const storedName = `${crypto.randomBytes(16).toString('hex')}${ext}`;
        const destination = path.join(groupDirectory, storedName);
        const originalName = getSafeOriginalName(file.originalname) || '添付ファイル';

        fs.mkdirSync(groupDirectory, { recursive: true });
        fs.writeFileSync(destination, file.buffer, { flag: 'wx' });
        writtenFiles.push(destination);

        insertFile.run(postId, storedName, originalName, file.size);
      }

      return postId;
    });

    return save();
  } catch (error) {
    for (const filePath of writtenFiles) {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    throw error;
  }
}

function getGroupFile(userId, groupId, fileId) {
  const normalizedGroupId = Number(groupId);
  const normalizedFileId = Number(fileId);
  if (
    !Number.isSafeInteger(normalizedGroupId) ||
    normalizedGroupId <= 0 ||
    !Number.isSafeInteger(normalizedFileId) ||
    normalizedFileId <= 0
  ) {
    return null;
  }

  const file = db.prepare(`
    SELECT files.stored_name, files.original_name
    FROM research_group_files AS files
    JOIN research_group_posts AS posts
      ON posts.id = files.post_id
    JOIN research_group_members AS membership
      ON membership.group_id = posts.group_id
      AND membership.user_id = ?
    WHERE posts.group_id = ?
      AND files.id = ?
  `).get(userId, normalizedGroupId, normalizedFileId);

  if (!file) {
    return null;
  }

  const groupDirectory = path.resolve(groupFilesRoot, String(normalizedGroupId));
  const filePath = path.resolve(groupDirectory, file.stored_name);
  if (
    !groupDirectory.startsWith(groupFilesRoot + path.sep) ||
    !filePath.startsWith(groupDirectory + path.sep) ||
    !fs.existsSync(filePath)
  ) {
    return null;
  }

  return { filePath, originalName: file.original_name };
}

function getStudentProfile(viewerId, studentId) {
  const normalizedViewerId = Number(viewerId);
  const normalizedStudentId = Number(studentId);
  if (
    !Number.isSafeInteger(normalizedViewerId) ||
    normalizedViewerId <= 0 ||
    !Number.isSafeInteger(normalizedStudentId) ||
    normalizedStudentId <= 0
  ) {
    return null;
  }

  const student = db.prepare(`
    SELECT id, name
    FROM users
    WHERE id = ?
      AND role = 'student'
      AND approved = 1
  `).get(normalizedStudentId);

  if (!student) {
    return null;
  }

  const paperDataPath = path.resolve(
    __dirname,
    '../../public/contentdata/paper.json'
  );
  let papers = [];

  if (fs.existsSync(paperDataPath)) {
    try {
      const allPapers = JSON.parse(fs.readFileSync(paperDataPath, 'utf8'));
      papers = allPapers.filter(paper =>
        String(paper.submittedBy) === String(normalizedStudentId) &&
        paper.approved === true
      );
      papers.sort((a, b) =>
        String(b.approvedAt || b.year || '').localeCompare(
          String(a.approvedAt || a.year || '')
        )
      );
    } catch (error) {
      throw new Error('提出論文の読み込みに失敗しました');
    }
  }

  return {
    ...student,
    researchFields: getResearchFields(normalizedStudentId),
    papers
  };
}

module.exports = {
  MatchingValidationError,
  RESEARCH_CATEGORIES,
  OTHER_CATEGORY,
  parseResearchFields,
  saveResearchFields,
  getResearchFields,
  getMatches,
  getGroups,
  getJoinableGroups,
  joinGroup,
  createGroup,
  getGroup,
  createPost,
  getGroupFile,
  getStudentProfile
};
