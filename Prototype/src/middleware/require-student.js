function requireStudent(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).send('ログインしてください');
  }

  if (req.session.user.role !== 'student') {
    return res.status(403).send('生徒専用のページです');
  }

  next();
}

module.exports = requireStudent;
