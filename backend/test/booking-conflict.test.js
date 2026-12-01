const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');
const { test } = require('node:test');

process.env.JWT_SECRET = 'serviqo-api-test';
process.env.MONGODB_DNS_SERVERS = '';
process.env.GEMINI_API_KEY = '';
process.env.NODE_ENV = 'test';

const mongoose = require('mongoose');
const app = require('../app');
const connectDatabase = require('../connection');
const User = require('../models/User');
const SlotLock = require('../models/SlotLock');
const { signToken } = require('../services/auth');

test('two customers cannot confirm the same worker slot', async (t) => {
  const mongoPort = Number(process.env.SERVIQO_TEST_MONGO_PORT || 27017);
  const uri = `mongodb://127.0.0.1:${mongoPort}/serviqo_test_${randomUUID()}`;
  await connectDatabase(uri);
  t.after(async () => {
    try { await mongoose.connection.dropDatabase(); }
    finally { await mongoose.disconnect(); }
  });
  await SlotLock.init();

  const [worker, ...customers] = await User.create([
    { role: 'worker', name: 'Demo electrician', trade: 'electrician', profileComplete: true, verification: { status: 'approved' }, rate: 800 },
    { role: 'customer', name: 'First demo customer' },
    { role: 'customer', name: 'Second demo customer' },
  ]);
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve())));
  const origin = `http://127.0.0.1:${server.address().port}/api`;

  async function request(path, user, body) {
    const response = await fetch(origin + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { Authorization: 'Bearer ' + signToken(user), 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() };
  }

  const requests = await Promise.all(customers.map(async (customer) => {
    const created = await request('/bookings', customer, { workerId: worker.id, whenLabel: 'tomorrow' });
    assert.equal(created.status, 201);
    const path = '/bookings/' + created.body.booking.id;
    const messages = await request(path + '/messages', worker);
    assert.equal(messages.status, 200);
    const offer = messages.body.messages.find((message) => message.type === 'offer');
    assert.ok(offer);
    assert.equal((await request(path + '/offers/' + offer.id + '/agree', worker, {})).status, 200);
    return { customer, path, booking: created.body.booking };
  }));
  assert.equal(requests[0].booking.scheduledFor, requests[1].booking.scheduledFor);

  const attempts = await Promise.all(requests.map(({ customer, path }) => request(path + '/confirm', customer, {})));
  assert.deepEqual(attempts.map(({ status }) => status).sort(), [200, 409]);
  const success = attempts.findIndex(({ status }) => status === 200);
  assert.equal(attempts[success].body.booking.status, 'confirmed');
  assert.equal(attempts[1 - success].body.code, 'SLOT_TAKEN');
  const losingRequest = requests[1 - success];
  assert.equal((await request(losingRequest.path, losingRequest.customer)).body.booking.status, 'agreed');
  const locks = await SlotLock.find({ worker: worker.id });
  assert.equal(locks.length, 2);
  assert.ok(locks.every((lock) => String(lock.booking) === requests[success].booking.id));
});
