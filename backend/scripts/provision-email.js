require('dotenv').config();
const mongoose = require('mongoose');
const connectDatabase = require('../connection');
const User = require('../models/User');
const { demos, hashPassword, normalizeEmail, validPassword } = require('../services/emailAuth');

async function provision() {
  const email = normalizeEmail(process.env.ACCOUNT_EMAIL);
  const password = process.env.ACCOUNT_PASSWORD;
  const existingId = process.env.ACCOUNT_ID;
  const name = (process.env.ACCOUNT_NAME || 'Admin').trim().slice(0, 60);

  if (!email || !validPassword(password) || Object.values(demos).some((demo) => demo.email === email)) {
    throw new Error('Set ACCOUNT_EMAIL to a non-demo address and ACCOUNT_PASSWORD to 8–128 characters.');
  }
  if (existingId && !mongoose.isObjectIdOrHexString(existingId)) throw new Error('ACCOUNT_ID must be a MongoDB user ID.');
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI before provisioning an account.');

  await connectDatabase(process.env.MONGODB_URI);
  const passwordHash = await hashPassword(password);
  if (existingId) {
    const user = await User.findById(existingId);
    if (!user || user.seeded) throw new Error('Select an existing non-demo account.');
    user.email = email;
    user.passwordHash = passwordHash;
    await user.save();
  } else {
    await User.create({ email, passwordHash, name, role: 'admin', profileComplete: true });
  }
  console.log('Email sign-in configured.');
}

provision().catch((err) => {
  console.error(err.code === 11000 ? 'An account already uses this email.' : err.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
