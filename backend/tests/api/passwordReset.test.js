import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import { api, createUser, PASSWORD, useTestDatabase } from '../helpers.js';

useTestDatabase();

describe('password reset', () => {
  // Without an email account the link is printed, which lets the test read it.
  const requestToken = async (email) => {
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    const { body } = await api().post('/auth/forgot-password', { email });
    const printed = log.mock.calls.flat().join(' ');
    log.mockRestore();
    return { token: printed.match(/#token=([a-f0-9]{64})/)?.[1], message: body.message };
  };
  const reset = (token, password = 'newpassw0rd') =>
    api().post('/auth/reset-password', { token, password });

  test('changes the password once and ends all logins', async () => {
    const user = await createUser();
    const { token, message } = await requestToken(user.email);
    const unknown = await requestToken('nobody@example.com');
    expect(unknown.token).toBeUndefined();
    expect(unknown.message).toBe(message);

    expect((await reset(token, 'short')).status).toBe(400);
    expect((await reset(token)).status).toBe(200);
    expect((await reset(token)).status).toBe(400);
    expect((await user.get('/auth/me')).status).toBe(401);
    const login = (password) => api().post('/auth/login', { email: user.email, password });
    expect((await login(PASSWORD)).status).toBe(401);
    expect((await login('newpassw0rd')).status).toBe(200);
  });

  test('refuses expired and replaced links', async () => {
    const user = await createUser();
    const first = await requestToken(user.email);
    const second = await requestToken(user.email);
    expect((await reset(first.token)).status).toBe(400);
    await mongoose.models.User.updateOne({ email: user.email }, { resetTokenExpiresAt: new Date() });
    expect((await reset(second.token)).status).toBe(400);
  });

  test('refuses a token of the wrong form', async () =>
    expect((await reset('abc')).status).toBe(400));
});
