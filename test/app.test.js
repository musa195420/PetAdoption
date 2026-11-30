const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { validateEnvironment } = require('../config/environment');
// Point SDKs only at local fixtures; these tests never access a hosted project.
Object.assign(process.env, {
  SUPABASE_URL: 'http://127.0.0.1:54321',
  SUPABASE_SERVICE_ROLE_KEY: 'test-only-service-role',
  ACCESS_TOKEN_SECRET: 'test-only-access',
  REFRESH_TOKEN_SECRET: 'test-only-refresh',
  TOKEN_TIME: '3',
  MONGODB_URL: '',
  STRIPE_SECRET_KEY: 'sk_test_local_fixture',
});
const app = require('../app');
const server = app.listen(0, '127.0.0.1');
after(() => new Promise(resolve => server.close(resolve)));
async function request(path, options) {
  if (!server.listening) await once(server, 'listening');
  return fetch(`http://127.0.0.1:${server.address().port}${path}`, options);
}
test('health keeps its existing contract without querying external services', async () => {
  const response = await request('/api');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 200, success: true, message: 'REST APIs are working.' });
});
test('unknown routes keep their response contract', async () => {
  const response = await request('/does-not-exist');
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { status: 400, success: false, message: 'Route not found' });
});
test('missing configuration names variables without echoing values', () => {
  assert.throws(() => validateEnvironment({ STRIPE_SECRET_KEY: 'do-not-print-me' }), error => {
    assert.match(error.message, /SUPABASE_URL/);
    assert.match(error.message, /ACCESS_TOKEN_SECRET/);
    assert.doesNotMatch(error.message, /do-not-print-me/);
    return true;
  });
});
test('invalid ports are rejected without echoing configuration', () => {
  const env = { ...process.env };
  delete env.APP_PORT;
  assert.equal(validateEnvironment(env).port, 3020);
  assert.throws(() => validateEnvironment({ ...env, APP_PORT: '99999' }), /APP_PORT/);
});

test('protected routes preserve unauthorized responses without touching Supabase', async () => {
  const response = await request('/api/users/');
  const body = await response.json();
  assert.equal(body.success, false);
  assert.match(body.message, /Unauthorized/);
});
test('Joi preserves user validation and bcrypt can verify stored hashes', () => {
  const { user } = require('../validation/users/user.schema');
  assert.equal(user.validate({ email: 'adopter@example.com', password: 'Pass123!', role: 'Adopter' }).error, undefined);
  assert.ok(user.validate({ email: 'invalid', password: 'x', role: 'Unknown' }).error);
  const bcrypt = require('bcrypt');
  const hash = bcrypt.hashSync('local-test-password', 4);
  assert.equal(bcrypt.compareSync('local-test-password', hash), true);
  assert.equal(bcrypt.compareSync('incorrect', hash), false);
});

test('Multer keeps multipart image buffers and form fields for Supabase uploads', async t => {
  const fixture = require('express')();
  const upload = require('../api/middleware/upload');
  fixture.post('/upload', upload.single('image'), (req, res) => res.json({
    field: req.file.fieldname,
    filename: req.file.originalname,
    content: req.file.buffer.toString(),
    pet: req.body.pet_id,
  }));
  const fixtureServer = fixture.listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => fixtureServer.close(resolve)));
  await once(fixtureServer, 'listening');
  const form = new FormData();
  form.set('pet_id', 'local-pet');
  form.set('image', new Blob(['test-image'], { type: 'image/png' }), 'pet.png');
  const response = await fetch(`http://127.0.0.1:${fixtureServer.address().port}/upload`, {
    method: 'POST', body: form,
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    field: 'image', filename: 'pet.png', content: 'test-image', pet: 'local-pet',
  });
});
