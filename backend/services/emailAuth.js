const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const deriveKey = promisify(scrypt);

function normalizeEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

function validPassword(value) {
  return typeof value === 'string' && value.length >= 8 && value.length <= 128;
}

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await deriveKey(password, salt, 64);
  return `${salt}:${key.toString('hex')}`;
}

async function verifyPassword(password, hash) {
  const [salt, encoded] = (hash || '00000000000000000000000000000000').split(':');
  const key = await deriveKey(password, salt, 64);
  return Boolean(encoded && timingSafeEqual(key, Buffer.from(encoded, 'hex')));
}

const demos = {
  customer: { email: 'sana.khan@example.com', phone: '03002000001' },
  worker: { email: 'muhammad.arif@example.com', phone: '03001000010' },
};

module.exports = { normalizeEmail, validPassword, hashPassword, verifyPassword, demos };
