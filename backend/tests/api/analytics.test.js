import mongoose from 'mongoose';
import { createUser, getCategoryId, useTestDatabase } from '../helpers.js';

useTestDatabase();

let user;
let other;
let ids;
beforeAll(async () => {
  [user, other] = [await createUser(), await createUser()];
  ids = {
    Food: await getCategoryId(user, 'Food'),
    Transport: await getCategoryId(user, 'Transport'),
    Bills: await getCategoryId(user, 'Bills'),
    Salary: await getCategoryId(user, 'Salary', 'income'),
  };
  const rows = [
    ['Food', 0.1, '2026-10-01'],
    ['Food', 0.2, '2026-10-31'],
    ['Salary', 1000, '2026-10-15'],
    ['Food', 299.7, '2026-12-01'],
    ['Transport', 100, '2026-12-20'],
    // Outside the range that the tests ask for
    ['Bills', 5000, '2026-09-30'],
    ['Bills', 5000, '2025-12-01'],
  ];
  for (const [name, amount, date] of rows) {
    await user.post('/transactions', { categoryId: ids[name], amount, date });
  }
});

const load = async (from, to, owner = user) =>
  (await owner.get(`/analytics?from=${from}&to=${to}`)).body.data;

test('sums each month and fills months without transactions', async () => {
  const { months, summary } = await load('2026-10', '2026-12');
  expect(months).toEqual([
    { month: '2026-10', income: 1000, expense: 0.3, balance: 999.7 },
    { month: '2026-11', income: 0, expense: 0, balance: 0 },
    { month: '2026-12', income: 0, expense: 399.7, balance: -399.7 },
  ]);
  expect(summary).toEqual({ income: 1000, expense: 400, balance: 600 });
});

test('ranks expense categories by amount with their share', async () => {
  const { categories } = await load('2026-10', '2026-12');
  expect(categories).toEqual([
    { id: ids.Food, name: 'Food', icon: 'utensils', amount: 300, count: 3, percent: 75 },
    { id: ids.Transport, name: 'Transport', icon: 'bus', amount: 100, count: 1, percent: 25 },
  ]);
});

test('the first and last day of a month belong to it', async () => {
  expect((await load('2026-10', '2026-10')).summary.expense).toBe(0.3);
  expect((await load('2026-09', '2026-09')).summary.expense).toBe(5000);
});

test('the same month of another year is separate', async () => {
  const { months } = await load('2025-12', '2026-12');
  expect(months).toHaveLength(13);
  expect(months.at(0).expense).toBe(5000);
  expect(months.at(-1).expense).toBe(399.7);
});

test('income only: no categories and no division by zero', async () => {
  const saver = await createUser();
  await saver.post('/transactions', { categoryId: ids.Salary, amount: 5, date: '2026-12-01' });
  const { summary, categories } = await load('2026-12', '2026-12', saver);
  expect(summary).toEqual({ income: 5, expense: 0, balance: 5 });
  expect(categories).toEqual([]);
});

test('agrees with the totals of the transaction list', async () => {
  const { summary } = await load('2026-10', '2026-12');
  const list = await user.get('/transactions?from=2026-10-01&to=2026-12-31');
  expect(summary).toEqual(list.body.data.summary);
});

test("does not show another user's data", async () => {
  const { summary, categories } = await load('2025-12', '2026-12', other);
  expect(summary).toEqual({ income: 0, expense: 0, balance: 0 });
  expect(categories).toEqual([]);
});

test.each([
  ['nothing', ''],
  ['only one end', 'from=2026-12'],
  ['a wrong month', 'from=2026-13&to=2026-12'],
  ['a reversed range', 'from=2026-12&to=2026-11'],
  ['more than 24 months', 'from=2024-12&to=2026-12'],
  ['unknown fields', 'from=2026-12&to=2026-12&userId=1'],
])('refuses %s', async (name, query) =>
  expect((await user.get(`/analytics?${query}`)).status).toBe(400)
);

test('allows exactly 24 months', async () =>
  expect((await load('2025-01', '2026-12')).months).toHaveLength(24));

test('answers within 1 second for 5,000 transactions', async () => {
  const busy = await createUser();
  const userId = new mongoose.Types.ObjectId(busy.id);
  await mongoose.models.Transaction.insertMany(
    Array.from({ length: 5000 }, (_, index) => ({
      userId,
      categoryId: ids.Food,
      type: 'expense',
      amount: 1,
      date: new Date(Date.UTC(2026, index % 12, 1 + (index % 28))),
    }))
  );
  const start = performance.now();
  const { summary } = await load('2026-01', '2026-12', busy);
  expect(performance.now() - start).toBeLessThan(1000);
  expect(summary.expense).toBe(5000);
});
