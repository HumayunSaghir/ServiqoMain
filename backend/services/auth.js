const jwt = require('jsonwebtoken');

const SECRET = () => process.env.JWT_SECRET || 'serviqo-dev-secret';

function signToken(user) {
  return jwt.sign({ _id: String(user._id), role: user.role, auth: 'email' }, SECRET(), { expiresIn: '7d' });
}

function verifyToken(token) {
  try {
    const session = jwt.verify(token, SECRET());
    return session.auth === 'email' ? session : null;
  } catch {
    return null;
  }
}

module.exports = { signToken, verifyToken };
