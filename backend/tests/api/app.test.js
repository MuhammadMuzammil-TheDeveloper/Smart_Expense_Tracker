import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app.js';
import { authorize } from '../../src/middlewares/auth.middleware.js';
import { api, createUser, useTestDatabase } from '../helpers.js';

useTestDatabase();

test('health reports the database', async () => {
  const { status, body } = await api().get('/health');
  expect(status).toBe(200);
  expect(body.data).toMatchObject({ status: 'ok', database: 'connected' });
});

test('unknown routes answer 404 as JSON', async () => {
  const { status, body } = await api().get('/nothing');
  expect(status).toBe(404);
  expect(body).toMatchObject({ success: false, errors: [] });
});

test('only the frontend is allowed by CORS', async () => {
  const { headers } = await request(app).get('/api/health').set('Origin', 'http://evil.example');
  expect(headers['access-control-allow-origin']).toBe('http://localhost:5173');
  expect(headers['x-powered-by']).toBeUndefined();
});

describe('broken requests are the fault of the client, not a server error', () => {
  const login = () => request(app).post('/api/auth/login').set('Content-Type', 'application/json');

  test('invalid JSON', async () => expect((await login().send('{"a":')).status).toBe(400));
  test('too large', async () =>
    expect((await login().send(JSON.stringify({ a: 'x'.repeat(200_000) }))).status).toBe(413));
  test('no body', async () => expect((await login()).status).toBe(400));
  test('a list instead of an object', async () =>
    expect((await login().send('[]')).status).toBe(400));
  test('unsupported character set', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json; charset=nonsense')
      .send('{}');
    expect(response.status).toBe(415);
    expect(response.body.success).toBe(false);
  });
  test('unsupported compression', async () => {
    const response = await login().set('Content-Encoding', 'nonsense').send('{}');
    expect(response.status).toBe(415);
  });
  test('invalid escape in the address', async () => {
    const user = await createUser();
    expect((await user.get('/transactions/%zz')).status).toBe(400);
  });
});

test('unexpected errors do not reveal details', async () => {
  const user = await createUser();
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  const find = jest.spyOn(mongoose.models.Goal, 'find').mockImplementation(() => {
    throw new Error('secret detail');
  });
  const { status, body } = await user.get('/goals');
  expect(status).toBe(500);
  expect(JSON.stringify(body)).not.toContain('secret detail');
  find.mockRestore();
  log.mockRestore();
});

test('authorize lets only the listed roles pass', () => {
  const next = jest.fn();
  authorize('ADMIN')({ user: { role: 'ADMIN' } }, {}, next);
  expect(next).toHaveBeenCalledTimes(1);
  expect(() => authorize('ADMIN')({ user: { role: 'USER' } }, {}, next)).toThrow(
    expect.objectContaining({ statusCode: 403 })
  );
});
