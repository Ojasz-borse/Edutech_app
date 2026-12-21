const jwt = require('jsonwebtoken');
const { ApiError } = require('./errors');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_catalyst_jwt_secret_change_in_prod';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function signSessionToken(sessionPayload) {
  return jwt.sign(sessionPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

function authMiddleware(req, _res, next) {
  const sessionHeader = req.headers['x-session-token'];
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const token = sessionHeader ? String(sessionHeader).trim() : bearerToken;

  if (!token) {
    return next(new ApiError(401, 'UNAUTHORIZED', 'Missing or invalid session token.'));
  }

  try {
    const decoded = verifyToken(token);
    req.auth = decoded;
    return next();
  } catch (err) {
    return next(new ApiError(401, 'INVALID_TOKEN', 'Session token expired or invalid.'));
  }
}

function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.auth) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Authentication required.'));
    }
    if (!allowedRoles.includes(req.auth.role)) {
      return next(
        new ApiError(403, 'FORBIDDEN_ROLE', `Role ${req.auth.role} is not permitted for this action.`)
      );
    }
    return next();
  };
}

module.exports = {
  signSessionToken,
  verifyToken,
  authMiddleware,
  requireRole,
};
