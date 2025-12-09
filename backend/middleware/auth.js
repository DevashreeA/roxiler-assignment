const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'secret-dev-key';

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if(!header) return res.status(401).json({ message: 'No token' });
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, SECRET);
    req.user = payload; // contains id, email, role
    next();
  } catch(e) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if(!req.user) return res.status(401).json({ message: 'No user' });
    if(req.user.role !== role) return res.status(403).json({ message: 'Forbidden' });
    next();
  }
}

module.exports = { authMiddleware, requireRole, SECRET };