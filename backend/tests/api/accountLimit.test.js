import { createHash } from 'node:crypto';
import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import { api, createUser, PASSWORD, useTestDatabase } from '../helpers.js';
import app from '../../src/app.js';

useTestDatabase();

test('one account is protected against guesses from many addresses, and a reset opens it again', async () => {
  // As behind the proxy of the host, where every visitor has an address of their own.
  app.set('trust proxy', 1);
  const { email, id } = await createUser();
  const other = await createUser();
  let address = 0;
  const logIn = (userEmail, password) => {
    address += 1;
    return api()
      .post('/auth/login', { email: userEmail, password })
      .set('X-Forwarded-For', `10.0.0.${address}`);
  };

  const statuses = [];
  for (let i = 0; i < 25; i += 1) statuses.push((await logIn(email, 'wrong')).status);
  expect(statuses).toEqual([...Array(20).fill(401), ...Array(5).fill(429)]);
  expect((await logIn(email.toUpperCase(), PASSWORD)).status).toBe(429);
  expect((await logIn(other.email, PASSWORD)).status).toBe(200);

  const token = 'ab'.repeat(32);
  await mongoose.models.User.updateOne(
    { _id: id },
    {
      resetTokenHash: createHash('sha256').update(token).digest('hex'),
      resetTokenExpiresAt: new Date(Date.now() + 60_000),
    }
  );
  jest.spyOn(console, 'error').mockImplementation(() => {});
  expect((await api().post('/auth/reset-password', { token, password: 'newpass123' })).status).toBe(200);
  expect((await logIn(email, 'newpass123')).status).toBe(200);
});
