import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

// Runs copies of the app the way Vercel does: src/app.js alone, without server.js.
const appFile = new URL('../../src/app.js', import.meta.url).href;
const folder = fileURLToPath(new URL('../../', import.meta.url));
const databaseUri = `${process.env.MONGODB_URI}_vercel`;
const copies = [];

const getFreePort = () =>
  new Promise((resolve) => {
    const server = createServer().listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

const startCopy = async () => {
  const port = await getFreePort();
  const code = `const { default: app } = await import(${JSON.stringify(appFile)});
    app.listen(${port}, () => console.log('ready'));`;
  const copy = spawn(process.execPath, ['--input-type=module', '-e', code], {
    cwd: folder,
    env: { ...process.env, NODE_ENV: 'production', VERCEL: '1', PORT: '', MONGODB_URI: databaseUri },
  });
  copies.push(copy);
  await new Promise((resolve) => {
    copy.stdout.on('data', (text) => String(text).includes('ready') && resolve());
  });
  return (path, body) =>
    fetch(`http://127.0.0.1:${port}/api${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
};

let database;
beforeAll(async () => {
  database = await mongoose.createConnection(databaseUri).asPromise();
  await database.dropDatabase();
});
afterAll(async () => {
  copies.forEach((copy) => copy.kill());
  await database.dropDatabase();
  await database.close();
});

test('connects on the first request, and copies of the app share the limits', async () => {
  const [first, second] = await Promise.all([startCopy(), startCopy()]);

  // Several first requests at once, as when a page loads.
  const answers = await Promise.all([first('/health'), first('/health'), second('/health')]);
  expect(answers.map(({ status }) => status)).toEqual([200, 200, 200]);

  const user = { name: 'Test User', email: 'user@example.com', password: 'passw0rd1' };
  expect((await first('/auth/register', user)).status).toBe(201);

  const statuses = [];
  for (let i = 0; i < 24; i += 1) {
    const send = i % 2 ? first : second;
    statuses.push((await send('/auth/login', { email: user.email, password: 'wrong' })).status);
  }
  expect(statuses).toEqual([...Array(20).fill(401), ...Array(4).fill(429)]);

  // Neither the email nor the address is readable in the stored counts.
  const counts = await database.collection('ratelimits').find().toArray();
  expect(counts.length).toBeGreaterThan(1);
  expect(JSON.stringify(counts)).not.toMatch(/user@example|127\.0\.0/);

  // No email account is set, and the answer is the same for every address.
  const resets = await Promise.all(
    [user.email, 'nobody@example.com'].map((email) => first('/auth/forgot-password', { email }))
  );
  expect(resets.map(({ status }) => status)).toEqual([503, 503]);
});
