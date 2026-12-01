const dns = require('dns');
const mongoose = require('mongoose');
const User = require('../models/User');

async function connectDatabase(url) {
  // Some networks block SRV lookups for mongodb+srv:// URIs; allow overriding the resolvers.
  const servers = (process.env.MONGODB_DNS_SERVERS || '').split(',').map((x) => x.trim()).filter(Boolean);
  if (servers.length) dns.setServers(servers);
  mongoose.set('strictQuery', true);
  const connection = await mongoose.connect(url, { serverSelectionTimeoutMS: 15000 });
  await User.init();
  const indexes = await User.collection.indexes();
  // The former phone-only schema indexed absent values as null, allowing only one email-only user.
  if (indexes.some((index) => index.name === 'phone_1' && index.unique && index.key.phone === 1)) {
    try {
      await User.collection.dropIndex('phone_1');
    } catch (err) {
      if (err.codeName !== 'IndexNotFound') throw err;
    }
  }
  return connection;
}

module.exports = connectDatabase;
