import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import { api, createUser, PASSWORD, useTestDatabase } from '../helpers.js';

useTestDatabase();

test('without a database every request gets a quick 503, and works again afterwards', async () => {
  const user = await createUser();
  await mongoose.disconnect();
  const start = Date.now();
  const answers = await Promise.all([
    user.get('/transactions'),
    api().post('/auth/login', { email: user.email, password: PASSWORD }),
    api().get('/health'),
  ]);
  await mongoose.connect(process.env.MONGODB_URI, { autoIndex: false });

  expect(answers.map(({ status }) => status)).toEqual([503, 503, 503]);
  expect(answers[0].body.message).toMatch(/^The database is not available/);
  expect(Date.now() - start).toBeLessThan(2000);
  expect((await user.get('/transactions')).status).toBe(200);
});

test('a connection that breaks during the request gives 503 as well', async () => {
  const user = await createUser();
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  const find = jest.spyOn(mongoose.models.Goal, 'find').mockImplementation(() => {
    throw new mongoose.mongo.MongoNetworkError('connection to secret-host closed');
  });
  const { status, body } = await user.get('/goals');
  find.mockRestore();
  expect(status).toBe(503);
  expect(JSON.stringify([body, log.mock.calls])).not.toContain('secret-host');
  log.mockRestore();
});
