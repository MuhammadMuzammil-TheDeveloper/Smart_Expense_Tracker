import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import { ensureDefaultCategories } from '../src/services/category.service.js';

export const PASSWORD = 'passw0rd1';
export const UNKNOWN_ID = 'a'.repeat(24);

// Call once at the top of an API test file: starts with an empty database and removes it at the end.
export const useTestDatabase = () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI, { autoIndex: false });
    await mongoose.connection.dropDatabase();
    await Promise.all(Object.values(mongoose.models).map((model) => model.createIndexes()));
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    await ensureDefaultCategories();
    log.mockRestore();
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
};

// api(token).get('/goals') sends a request to /api/goals with that login.
export const api = (token) => {
  const send = (method) => (path, body) => {
    const call = request(app)[method](`/api${path}`);
    if (token) call.set('Authorization', `Bearer ${token}`);
    return body === undefined ? call : call.send(body);
  };
  return { get: send('get'), post: send('post'), patch: send('patch'), delete: send('delete') };
};

let userCount = 0;

// Registers a new user and returns their api(...).
export const createUser = async () => {
  userCount += 1;
  const email = `user${userCount}@example.com`;
  const { body } = await api().post('/auth/register', { name: 'Test User', email, password: PASSWORD });
  return { ...api(body.data.token), email, token: body.data.token, id: body.data.user.id };
};

export const getCategoryId = async (user, name, type = 'expense') => {
  const { body } = await user.get(`/categories?type=${type}`);
  return body.data.categories.find((category) => category.name === name).id;
};

// { amount: 'Enter an amount' }
export const errorsOf = ({ body }) =>
  Object.fromEntries(body.errors.map(({ field, message }) => [field, message]));

// "YYYY-MM-DD", counted from today in UTC
export const dayFromToday = (days) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
