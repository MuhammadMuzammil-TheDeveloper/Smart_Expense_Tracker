import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { updateRole } from '../../src/repositories/user.repository.js';
import { api, createUser, errorsOf, PASSWORD, useTestDatabase } from '../helpers.js';

useTestDatabase();

const valid = { name: 'Sara Khan', email: 'sara@example.com', password: PASSWORD };
const register = (changes) => api().post('/auth/register', { ...valid, ...changes });

describe('register', () => {
  test('creates a USER and logs in', async () => {
    const { status, body } = await register({ email: '  SARA@Example.com ', name: '  Sara Khan ' });
    expect(status).toBe(201);
    expect(body.data.user).toMatchObject({ name: 'Sara Khan', email: valid.email, role: 'USER' });
    expect(JSON.stringify(body)).not.toMatch(/passwordHash|tokenVersion|\$2b\$/);
    expect((await api(body.data.token).get('/auth/me')).status).toBe(200);
  });

  test('stores only a hash of the password', async () => {
    const user = await mongoose.models.User.findOne({ email: valid.email }).select('+passwordHash');
    expect(user.passwordHash).toMatch(/^\$2b\$12\$/);
  });

  test('refuses an email that is taken, in any case', async () => {
    const response = await register({ email: 'Sara@EXAMPLE.com' });
    expect(response.status).toBe(409);
    expect(errorsOf(response)).toHaveProperty('email');
  });

  test('two sign-ups at the same moment make one account', async () => {
    const answers = await Promise.all([1, 2].map(() => register({ email: 'race@example.com' })));
    expect(answers.map(({ status }) => status).sort()).toEqual([201, 409]);
  });

  test.each([
    ['short name', { name: 'A' }, 'name'],
    ['blank name', { name: '    ' }, 'name'],
    ['long name', { name: 'a'.repeat(61) }, 'name'],
    ['invalid email', { email: 'sara@' }, 'email'],
    ['short password', { password: 'abc123' }, 'password'],
    ['password without number', { password: 'passwords' }, 'password'],
    ['password without letter', { password: '12345678' }, 'password'],
    ['password over 72 bytes', { password: `a1${'é'.repeat(36)}` }, 'password'],
    ['own role', { role: 'ADMIN' }, 'role'],
    ['object as email', { email: { $gt: '' } }, 'email'],
  ])('refuses: %s', async (name, changes, field) => {
    const response = await register({ email: 'new@example.com', ...changes });
    expect(response.status).toBe(400);
    expect(errorsOf(response)).toHaveProperty(field);
  });
});

describe('login', () => {
  test('works with the email in any case', async () =>
    expect(
      (await api().post('/auth/login', { email: 'SARA@example.com', password: PASSWORD })).status
    ).toBe(200));

  test('gives the same answer for a wrong password and an unknown email', async () => {
    const wrong = await api().post('/auth/login', { email: valid.email, password: 'wrong' });
    const unknown = await api().post('/auth/login', { email: 'no@example.com', password: 'wrong' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  test('refuses a query object as password', async () =>
    expect(
      (await api().post('/auth/login', { email: valid.email, password: { $ne: '' } })).status
    ).toBe(400));
});

describe('tokens', () => {
  const secret = () => process.env.JWT_SECRET;

  test('every private route needs a login', async () => {
    const paths = [
      '/auth/me',
      '/categories',
      '/transactions',
      '/budgets?month=2026-12',
      '/goals',
      '/analytics?from=2026-12&to=2026-12',
      '/reports?month=2026-12',
      '/reports/pdf?month=2026-12',
      '/reports/csv?month=2026-12',
    ];
    for (const path of paths) expect((await api().get(path)).status).toBe(401);
  });

  test('refuses altered, expired, foreign and unsigned tokens', async () => {
    const { id, token } = await createUser();
    const payload = { tokenVersion: 0 };
    const tokens = [
      `${token.slice(0, -3)}abc`,
      jwt.sign(payload, secret(), { subject: id, expiresIn: -1 }),
      jwt.sign(payload, 'another-secret-another-secret-12345', { subject: id }),
      jwt.sign(payload, '', { subject: id, algorithm: 'none' }),
      jwt.sign(payload, secret(), { subject: 'a'.repeat(24) }),
    ];
    for (const bad of tokens) expect((await api(bad).get('/auth/me')).status).toBe(401);
  });

  test('logout ends every login of the user, but not of others', async () => {
    const user = await createUser();
    const other = await createUser();
    const second = await api().post('/auth/login', { email: user.email, password: PASSWORD });
    expect((await user.post('/auth/logout')).status).toBe(200);
    expect((await user.get('/auth/me')).status).toBe(401);
    expect((await api(second.body.data.token).get('/auth/me')).status).toBe(401);
    expect((await other.get('/auth/me')).status).toBe(200);
  });

  test('a role change applies at once', async () => {
    const user = await createUser();
    await updateRole(user.email, 'ADMIN');
    expect((await user.get('/auth/me')).body.data.user.role).toBe('ADMIN');
  });
});

describe('profile', () => {
  test('changes the name, and nothing else', async () => {
    const user = await createUser();
    const { status, body } = await user.patch('/auth/me', { name: '  Sara   Khan ' });
    expect(status).toBe(200);
    expect(body.data.user).toMatchObject({ name: 'Sara Khan', email: user.email, role: 'USER' });
    expect((await user.get('/auth/me')).body.data.user.name).toBe('Sara Khan');

    expect((await user.patch('/auth/me', { name: 'Sara', role: 'ADMIN' })).status).toBe(400);
    expect((await user.patch('/auth/me', { email: 'new@example.com' })).status).toBe(400);
    expect(errorsOf(await user.patch('/auth/me', { name: '\u200b\u3164' }))).toEqual({
      name: 'Enter your name',
    });
    expect((await api().patch('/auth/me', { name: 'Sara' })).status).toBe(401);
  });

  test('a new password needs the current one and ends the other sessions', async () => {
    const user = await createUser();
    const change = (currentPassword, newPassword) =>
      user.post('/auth/change-password', { currentPassword, newPassword });

    const wrong = await change('wrong', 'newpass123');
    expect(wrong.status).toBe(400);
    expect(errorsOf(wrong)).toEqual({ currentPassword: 'This is not your current password' });
    expect((await change(PASSWORD, 'short')).status).toBe(400);
    expect((await change(PASSWORD, PASSWORD)).status).toBe(400);
    expect((await user.get('/auth/me')).status).toBe(200);

    const { status, body } = await change(PASSWORD, 'newpass123');
    expect(status).toBe(200);
    expect(JSON.stringify(body)).not.toContain('$2b$');
    expect((await user.get('/auth/me')).status).toBe(401);
    expect((await api(body.data.token).get('/auth/me')).status).toBe(200);

    const logIn = (password) => api().post('/auth/login', { email: user.email, password });
    expect((await logIn(PASSWORD)).status).toBe(401);
    expect((await logIn('newpass123')).status).toBe(200);
  });
});
