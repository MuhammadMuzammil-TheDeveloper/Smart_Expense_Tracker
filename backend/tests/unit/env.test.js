import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const envFile = new URL('../../src/config/env.js', import.meta.url).href;
const folder = fileURLToPath(new URL('../../', import.meta.url));

// Loads env.js in its own process, because it stops the process when a value is wrong.
const load = (changes) => {
  const { status, stderr } = spawnSync(
    process.execPath,
    ['--input-type=module', '-e', `await import(${JSON.stringify(envFile)})`],
    { cwd: folder, env: { ...process.env, ...changes }, encoding: 'utf8' }
  );
  return { status, stderr };
};

test('starts with valid values', () => {
  expect(load({ DNS_SERVERS: '' }).status).toBe(0);
  expect(load({ DNS_SERVERS: '8.8.8.8, 1.1.1.1' }).status).toBe(0);
});

test('needs no port on Vercel', () => {
  expect(load({ VERCEL: '1', PORT: '' }).status).toBe(0);
});

test('warns when production has no email account', () => {
  const { status, stderr } = load({ NODE_ENV: 'production' });
  expect(status).toBe(0);
  expect(stderr).toContain('SMTP_HOST');
});

test.each([
  ['a missing port', { PORT: '' }, 'PORT'],
  ['a port that is no number', { PORT: 'abc' }, 'PORT'],
  ['a URI with a placeholder', { MONGODB_URI: 'mongodb+srv://u:<password>@h/db' }, 'placeholder'],
  ['a URI without a database', { MONGODB_URI: 'mongodb+srv://u:secret99@h/?x=1' }, 'no database name'],
  ['a URI of another kind', { MONGODB_URI: 'http://h/db' }, 'must start with'],
  ['a short JWT secret', { JWT_SECRET: 'short' }, 'JWT_SECRET'],
  ['a wrong token lifetime', { JWT_EXPIRES_IN: 'soon' }, 'JWT_EXPIRES_IN'],
  ['a DNS server that is no address', { DNS_SERVERS: '8.8.8.8, google' }, 'DNS_SERVERS'],
  ['a wrong client URL', { CLIENT_URL: 'localhost' }, 'CLIENT_URL'],
  ['half an email account', { SMTP_HOST: 'smtp.example.com' }, 'SMTP_USER'],
])('stops on %s', (name, changes, hint) => {
  const { status, stderr } = load(changes);
  expect(status).toBe(1);
  expect(stderr).toContain(hint);
  expect(stderr).not.toContain('secret99');
});
