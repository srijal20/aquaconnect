const jwt = require('jsonwebtoken');

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  // Fail loudly rather than silently signing tokens with a public default.
  throw new Error(
    'JWT_SECRET env var is required in production. Set a long random string (e.g. `openssl rand -hex 32`).'
  );
}

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me-in-production';

function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' });
}

function verifyToken(token) {
  return jwt.verify(token, SECRET);
}

module.exports = { signToken, verifyToken, SECRET };
