const User = require('../models/User');
const { signToken } = require('../services/auth');
const { normalizeEmail, validPassword, hashPassword, verifyPassword, demos } = require('../services/emailAuth');
const { serializeSelf } = require('../views/serializers');
const { persist } = require('../middlewares/upload');
const { applyContactPhone } = require('../services/contact');

function startSession(res, user) {
  res.cookie('rr_token', signToken(user), {
    httpOnly: true,
    sameSite: 'lax',
    // HTTPS-only in production; COOKIE_SECURE=false allows plain http://localhost (e.g. Docker)
    secure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 3600 * 1000,
  });
  return res.json({ user: serializeSelf(user) });
}

async function signup(req, res) {
  const { password, role, name } = req.body || {};
  const email = normalizeEmail(req.body?.email);
  if (!email || !validPassword(password)) {
    return res.status(400).json({ error: 'Enter a valid email and a password of 8 to 128 characters.' });
  }
  if (!['customer', 'worker'].includes(role)) {
    return res.status(400).json({ error: 'Choose a role: customer or worker.' });
  }
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Enter your name.' });
  }
  if (Object.values(demos).some((account) => account.email === email)) {
    return res.status(409).json({ error: 'This email is reserved for a demo account.' });
  }

  try {
    const user = await User.create({ email, passwordHash: await hashPassword(password), role, name: name.trim().slice(0, 60) });
    return startSession(res.status(201), user);
  } catch (err) {
    if (err.code === 11000 && err.keyPattern?.email) {
      return res.status(409).json({ error: 'An account already uses this email.' });
    }
    throw err;
  }
}

async function login(req, res) {
  const email = normalizeEmail(req.body?.email);
  const password = req.body?.password;
  if (!email || !validPassword(password)) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!(await verifyPassword(password, user?.passwordHash))) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }
  return startSession(res, user);
}

async function demoLogin(req, res) {
  if (String(process.env.DEMO_LOGIN).toLowerCase() === 'false') {
    return res.status(404).json({ error: 'Demo sign-in is turned off.' });
  }
  const { role } = req.body || {};
  if (!['customer', 'worker'].includes(role)) {
    return res.status(400).json({ error: 'Choose a role: customer or worker.' });
  }
  const { email, phone } = demos[role];
  let user = await User.findOne({ email, role, seeded: true });
  if (!user) {
    // Attach the email to an existing seeded account without replacing its bookings or reviews.
    user = await User.findOneAndUpdate(
      { phone, role, seeded: true, email: { $exists: false } },
      { $set: { email } },
      { new: true }
    ) || await User.findOne({ email, role, seeded: true });
  }
  if (!user) return res.status(503).json({ error: 'The demo accounts are not set up yet.' });
  return startSession(res, user);
}

async function me(req, res) {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(401).json({ error: 'Account not found' });
  return res.json({ user: serializeSelf(user) });
}

function logout(req, res) {
  res.clearCookie('rr_token');
  return res.json({ ok: true });
}

async function updateMe(req, res) {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(401).json({ error: 'Account not found' });
  const { name, area, phone } = req.body || {};
  applyContactPhone(user, phone);
  if (typeof name === 'string') user.name = name.trim().slice(0, 60);
  if (typeof area === 'string') user.area = area.slice(0, 60);
  await user.save();
  return res.json({ user: serializeSelf(user) });
}

// POST /api/auth/me/avatar  (multipart, field "image")  - profile picture for any role
async function setAvatar(req, res) {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(401).json({ error: 'Account not found' });
  const url = await persist(req.file, 'image');
  if (!url) return res.status(400).json({ error: 'Please upload an image in jpg, png or webp format' });
  user.avatarUrl = url;
  await user.save();
  return res.json({ user: serializeSelf(user) });
}

// DELETE /api/auth/me/avatar
async function removeAvatar(req, res) {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(401).json({ error: 'Account not found' });
  user.avatarUrl = '';
  await user.save();
  return res.json({ user: serializeSelf(user) });
}

module.exports = { signup, login, demoLogin, me, logout, updateMe, setAvatar, removeAvatar };
