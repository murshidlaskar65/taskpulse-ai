const { verifyToken } = require('../utils/crypto');

/**
 * Middleware that validates the Authorization Bearer JWT and attaches req.user.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  const payload = verifyToken(token);
  if (!payload || !payload.id) {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }

  req.user = {
    id: payload.id,
    email: payload.email,
    name: payload.name,
  };
  return next();
}

module.exports = { requireAuth };
