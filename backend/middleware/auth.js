const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.userRole !== 'admin' && req.userRole !== 'super_admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

const moderatorOnly = (req, res, next) => {
  if (!['moderator', 'admin', 'super_admin'].includes(req.userRole)) {
    return res.status(403).json({ message: 'Moderator access required' });
  }
  next();
};

module.exports = { auth, adminOnly, moderatorOnly };
