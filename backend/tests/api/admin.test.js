import mongoose from 'mongoose';
import { updateRole } from '../../src/repositories/user.repository.js';
import {
  api,
  createUser,
  dayFromToday,
  errorsOf,
  getCategoryId,
  PASSWORD,
  UNKNOWN_ID,
  useTestDatabase,
} from '../helpers.js';

useTestDatabase();

let admin;
let user;
beforeAll(async () => {
  [admin, user] = [await createUser(), await createUser()];
  await updateRole(admin.email, 'ADMIN');
});

const login = ({ email }) => api().post('/auth/login', { email, password: PASSWORD });

test('refuses visitors and normal users on every route', async () => {
  const calls = [
    ['get', '/admin/statistics'],
    ['get', '/admin/users'],
    ['patch', `/admin/users/${UNKNOWN_ID}`],
    ['get', '/admin/categories'],
    ['post', '/admin/categories'],
    ['patch', `/admin/categories/${UNKNOWN_ID}`],
    ['delete', `/admin/categories/${UNKNOWN_ID}`],
  ];
  for (const [method, path] of calls) {
    expect((await api()[method](path)).status).toBe(401);
    expect((await user[method](path)).status).toBe(403);
  }
});

describe('users', () => {
  const list = async (query = '') => (await admin.get(`/admin/users${query}`)).body.data;

  test('lists accounts, newest first, without secrets', async () => {
    const { body } = await admin.get('/admin/users');
    expect(body.data.users.map(({ email }) => email)).toEqual([user.email, admin.email]);
    expect(Object.keys(body.data.users[0]).sort()).toEqual(
      ['createdAt', 'email', 'id', 'isBlocked', 'name', 'role', 'transactionCount'].sort()
    );
    expect(body.data.users[0]).toMatchObject({ isBlocked: false, transactionCount: 0 });
  });

  test('searches, filters and pages', async () => {
    expect((await list(`?search=${user.email.toUpperCase()}`)).pagination.total).toBe(1);
    // A dot is a dot, not "any character".
    expect((await list('?search=example.co.')).pagination.total).toBe(0);
    expect((await list('?role=ADMIN')).users.map(({ id }) => id)).toEqual([admin.id]);
    expect((await list('?status=blocked')).users).toEqual([]);
    const second = await list('?limit=1&page=2');
    expect(second.users.map(({ id }) => id)).toEqual([admin.id]);
    expect(second.pagination).toEqual({ page: 2, limit: 1, total: 2, totalPages: 2 });
  });

  test('includes accounts from before blocking existed as active', async () => {
    const { User } = mongoose.models;
    await User.collection.updateOne({ email: user.email }, { $unset: { isBlocked: 1 } });
    const { users } = await list('?status=active');
    expect(users).toHaveLength(2);
    expect(users[0].isBlocked).toBe(false);
  });

  test('blocks an account at once and unblocks it', async () => {
    const target = await createUser();
    const blocked = await admin.patch(`/admin/users/${target.id}`, { isBlocked: true });
    expect(blocked.body.data.user).toMatchObject({ id: target.id, isBlocked: true });
    expect((await target.get('/auth/me')).status).toBe(401);

    const refused = await login(target);
    expect(refused.status).toBe(403);
    expect(refused.body.message).toContain('blocked');
    // A wrong password does not reveal that the account is blocked.
    const wrong = await api().post('/auth/login', { email: target.email, password: 'wrong1234' });
    expect(wrong.status).toBe(401);

    await admin.patch(`/admin/users/${target.id}`, { isBlocked: false });
    expect((await login(target)).status).toBe(200);
    // The session from before stays ended.
    expect((await target.get('/auth/me')).status).toBe(401);
  });

  test('gives and takes the admin role', async () => {
    const target = await createUser();
    await admin.patch(`/admin/users/${target.id}`, { role: 'ADMIN' });
    expect((await target.get('/admin/users')).status).toBe(200);
    await admin.patch(`/admin/users/${target.id}`, { role: 'USER' });
    expect((await target.get('/admin/users')).status).toBe(403);
  });

  test('does not let admins change themselves', async () => {
    for (const changes of [{ role: 'USER' }, { isBlocked: true }]) {
      expect((await admin.patch(`/admin/users/${admin.id}`, changes)).status).toBe(403);
    }
  });

  test.each([
    ['nothing', {}],
    ['an unknown role', { role: 'OWNER' }],
    ['text as blocked state', { isBlocked: 'true' }],
    ['another field', { email: 'new@example.com' }],
  ])('refuses %s', async (name, changes) => {
    expect((await admin.patch(`/admin/users/${user.id}`, changes)).status).toBe(400);
  });

  test('answers 404 for an unknown user and 400 for a wrong id', async () => {
    expect((await admin.patch(`/admin/users/${UNKNOWN_ID}`, { role: 'USER' })).status).toBe(404);
    expect((await admin.patch('/admin/users/abc', { role: 'USER' })).status).toBe(400);
  });
});

describe('default categories', () => {
  const add = (changes) =>
    admin.post('/admin/categories', { name: 'Fitness', type: 'expense', icon: 'dumbbell', ...changes });
  const names = async () =>
    (await user.get('/categories')).body.data.categories.map(({ name }) => name);

  test('adds, renames and deletes one for all users', async () => {
    const { status, body } = await add();
    expect(status).toBe(201);
    expect(body.data.category).toMatchObject({ isDefault: true, transactionCount: 0 });
    expect(await names()).toContain('Fitness');

    const { id } = body.data.category;
    await admin.patch(`/admin/categories/${id}`, { name: 'Sports' });
    expect(await names()).toContain('Sports');
    expect((await admin.delete(`/admin/categories/${id}`)).status).toBe(200);
    expect(await names()).not.toContain('Sports');
  });

  test('refuses a name that another default has', async () => {
    const response = await add({ name: 'food' });
    expect(response.status).toBe(409);
    expect(errorsOf(response).name).toContain('already');
    const transport = await getCategoryId(user, 'Transport');
    expect((await admin.patch(`/admin/categories/${transport}`, { name: 'FOOD' })).status).toBe(409);
  });

  test('a user can still edit an own category that now has the name of a default', async () => {
    const own = await user.post('/categories', { name: 'Pets', type: 'expense' });
    const added = await add({ name: 'pets' });
    expect(added.status).toBe(201);
    const path = `/categories/${own.body.data.category.id}`;
    expect((await user.patch(path, { name: 'Pets', icon: 'paw-print' })).status).toBe(200);
    expect((await user.patch(path, { name: 'Food' })).status).toBe(409);
    await admin.delete(`/admin/categories/${added.body.data.category.id}`);
  });

  test('keeps a category that users have transactions or budgets in', async () => {
    const food = await getCategoryId(user, 'Food');
    const bills = await getCategoryId(user, 'Bills');
    await user.post('/transactions', { categoryId: food, amount: 10, date: dayFromToday(0) });
    await user.post('/budgets', { categoryId: bills, month: '2026-12', limitAmount: 10 });
    for (const id of [food, bills]) {
      expect((await admin.delete(`/admin/categories/${id}`)).status).toBe(409);
    }
    const { categories } = (await admin.get('/admin/categories')).body.data;
    expect(categories.find(({ id }) => id === food).transactionCount).toBe(1);
  });

  test('keeps the last default of a type', async () => {
    const income = (await admin.get('/admin/categories')).body.data.categories.filter(
      ({ type }) => type === 'income'
    );
    const results = [];
    for (const { id } of income) {
      results.push((await admin.delete(`/admin/categories/${id}`)).status);
    }
    expect(results).toEqual([...Array(income.length - 1).fill(200), 409]);
  });

  test('does not show or change the categories of users', async () => {
    const own = await user.post('/categories', { name: 'Secret', type: 'expense' });
    const { id } = own.body.data.category;
    expect(JSON.stringify((await admin.get('/admin/categories')).body)).not.toContain('Secret');
    expect((await admin.patch(`/admin/categories/${id}`, { name: 'Mine' })).status).toBe(404);
    expect((await admin.delete(`/admin/categories/${id}`)).status).toBe(404);
  });
});

test('counts users and records, without amounts or names of custom categories', async () => {
  const { Transaction, User } = mongoose.models;
  const old = new Date(Date.now() - 40 * 24 * 60 * 60 * 1000);
  const sleeper = await createUser();
  const food = await getCategoryId(sleeper, 'Food');
  await sleeper.post('/transactions', { categoryId: food, amount: 98765, date: dayFromToday(-40) });
  await Transaction.collection.updateOne({ amount: 98765 }, { $set: { createdAt: old } });
  await User.collection.updateOne({ email: sleeper.email }, { $set: { createdAt: old } });
  await admin.patch(`/admin/users/${sleeper.id}`, { isBlocked: true });

  const { data } = (await admin.get('/admin/statistics')).body;
  // The admin, the user, the two accounts of the tests above, and the sleeper
  expect(data.users).toEqual({ total: 5, admins: 1, blocked: 1, active: 1, newThisMonth: 4 });
  expect(data.signups).toHaveLength(6);
  expect(data.signups.reduce((sum, { count }) => sum + count, 0)).toBe(5);
  expect(data.records).toEqual({ transactions: 2, budgets: 1, goals: 0, customCategories: 2 });
  expect(data.topCategories).toMatchObject([{ name: 'Food', transactionCount: 2 }]);
  expect(JSON.stringify(data)).not.toMatch(/98765|Secret/);
});

test('two admins who remove each other at the same moment do not leave the app without one', async () => {
  const { User } = mongoose.models;
  for (const change of [{ role: 'USER' }, { isBlocked: true }]) {
    for (let round = 0; round < 5; round += 1) {
      await User.updateMany({}, { role: 'USER', isBlocked: false });
      const [a, b] = [await createUser(), await createUser()];
      await User.updateMany({ _id: { $in: [a.id, b.id] } }, { role: 'ADMIN' });

      await Promise.all([
        a.patch(`/admin/users/${b.id}`, change),
        b.patch(`/admin/users/${a.id}`, change),
      ]);
      expect(
        await User.countDocuments({ role: 'ADMIN', isBlocked: false })
      ).toBeGreaterThanOrEqual(1);
    }
  }
});
