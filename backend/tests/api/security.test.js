import { updateRole } from '../../src/repositories/user.repository.js';
import { api, createUser, dayFromToday, getCategoryId, useTestDatabase } from '../helpers.js';

// One look across all modules. The details of each module are in its own test file.
useTestDatabase();

let owner;
let stranger;
let admin;
let records;
beforeAll(async () => {
  [owner, stranger, admin] = [await createUser(), await createUser(), await createUser()];
  await updateRole(admin.email, 'ADMIN');
  const categoryId = await getCategoryId(owner, 'Food');
  const add = async (path, body) =>
    Object.values((await owner.post(path, body)).body.data).find((value) => value?.id).id;

  records = {
    categories: await add('/categories', { name: 'Private category', type: 'expense' }),
    transactions: await add('/transactions', { categoryId, amount: 5, date: dayFromToday(0) }),
    budgets: await add('/budgets', { categoryId, month: '2026-12', limitAmount: 5 }),
    goals: await add('/goals', {
      title: 'Private goal',
      targetAmount: 5,
      targetDate: dayFromToday(90),
    }),
  };
});

const changes = {
  categories: { name: 'Taken' },
  transactions: { amount: 1 },
  budgets: { limitAmount: 1 },
  goals: { title: 'Taken' },
};

test.each(['categories', 'transactions', 'budgets', 'goals'])(
  'nobody else can change or delete %s, not even an admin',
  async (name) => {
    const path = `/${name}/${records[name]}`;
    for (const person of [stranger, admin]) {
      expect((await person.patch(path, changes[name])).status).toBe(404);
      expect((await person.delete(path)).status).toBe(404);
    }
    expect((await api().patch(path, changes[name])).status).toBe(401);
    // Still there, and the owner can use it.
    expect((await owner.patch(path, changes[name])).status).toBe(200);
  }
);

test('a request cannot choose the owner of a new record', async () => {
  const categoryId = await getCategoryId(owner, 'Food');
  const { status } = await stranger.post('/transactions', {
    categoryId,
    amount: 1,
    date: dayFromToday(0),
    userId: owner.id,
  });
  expect(status).toBe(400);
});

test('database operators in a query are refused, not run', async () => {
  const paths = [
    '/transactions?type[$ne]=expense',
    '/transactions?search[$regex]=.*',
    '/categories?type[$gt]=',
    '/budgets?month[$ne]=2026-01',
    '/reports?month[$ne]=2026-01',
  ];
  for (const path of paths) {
    const { status } = await owner.get(path);
    // A plain query parser reads "type[$ne]" as an unknown name.
    expect(status).toBe(400);
  }
});

test('answers carry the protective headers and are never stored', async () => {
  const { headers } = await owner.get('/transactions');
  expect(headers['cache-control']).toBe('no-store');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['strict-transport-security']).toContain('max-age=');
  expect(headers['content-security-policy']).toContain("default-src 'self'");
  expect(headers).not.toHaveProperty('x-powered-by');
});

test('text with HTML comes back unchanged as JSON', async () => {
  const title = '<img src=x onerror=alert(1)>';
  const response = await owner.post('/goals', {
    title,
    targetAmount: 5,
    targetDate: dayFromToday(90),
  });
  expect(response.headers['content-type']).toContain('application/json');
  expect(response.body.data.goal.title).toBe(title);
});
