const test = require('node:test');
const assert = require('node:assert/strict');

test('health endpoint explains that MongoDB is not connected', async () => {
  const { createApp } = require('../src/app');
  delete process.env.MONGODB_URI;
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const port = server.address().port;
  const response = await fetch(`http://127.0.0.1:${port}/api/health`);
  const body = await response.json();
  assert.equal(response.status, 503);
  assert.equal(body.database, 'non connecté');
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('CRUD is guarded when MongoDB is not connected', async () => {
  const { createApp } = require('../src/app');
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const port = server.address().port;
  const response = await fetch(`http://127.0.0.1:${port}/api/checkpoints`);
  const body = await response.json();
  assert.equal(response.status, 503);
  assert.match(body.error, /MongoDB/);
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});
