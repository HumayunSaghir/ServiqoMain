const { execFileSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const mongoose = require('mongoose');

const mongoPort = Number(process.env.SERVIQO_TEST_MONGO_PORT || 27017);
const uri = `mongodb://127.0.0.1:${mongoPort}/serviqo_browser_test_${randomUUID()}`;
Object.assign(process.env, {
  MONGODB_URI: uri,
  MONGODB_DNS_SERVERS: '',
  JWT_SECRET: 'serviqo-browser-test',
  NODE_ENV: 'test',
  GEMINI_API_KEY: '',
  DEMO_LOGIN: 'true',
});

const app = require('../app');
const connectDatabase = require('../connection');

async function start() {
  await connectDatabase(uri);
  try {
    execFileSync(process.execPath, ['scripts/seed.js'], { stdio: 'inherit' });
  } catch (err) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    throw err;
  }
  const server = app.listen(5515, '127.0.0.1');
  function shutdown() {
    server.close(async () => {
      try { await mongoose.connection.dropDatabase(); }
      finally { await mongoose.disconnect(); }
    });
  }
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

start().catch((err) => { console.error(err); process.exit(1); });
