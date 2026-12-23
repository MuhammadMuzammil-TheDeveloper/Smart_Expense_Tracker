import { createUser, errorsOf, getCategoryId, useTestDatabase } from '../helpers.js';

useTestDatabase();

const MONTH = '2026-11';
let user;
let other;
let food;
let transport;
let salary;
// Every test begins with a new user, so spending never carries over.
beforeEach(async () => {
  [user, other] = [await createUser(), await createUser()];
  food = await getCategoryId(user, 'Food');
  transport = await getCategoryId(user, 'Transport');
  salary = await getCategoryId(user, 'Salary', 'income');
});

const addBudget = (body) =>
  user.post('/budgets', { categoryId: food, month: MONTH, limitAmount: 1000, ...body });
const spend = async (amount, body) =>
  (await user.post('/transactions', { categoryId: food, amount, date: '2026-11-10', ...body })).body.data;
const list = async (month = MONTH) => (await user.get(`/budgets?month=${month}`)).body.data;

test('counts spending of its own month and category only', async () => {
  await spend(100, { date: '2026-11-01' });
  await spend(50, { date: '2026-11-30' });
  await spend(900, { date: '2026-10-31' });
  await spend(900, { categoryId: transport });
  await spend(900, { categoryId: salary });
  const { status, body } = await addBudget();
  expect(status).toBe(201);
  expect(body.data.budget).toMatchObject({
    spent: 150,
    remaining: 850,
    percentUsed: 15,
    status: 'ok',
  });
});

test('alerts once at exactly 80% and once at exactly 100%', async () => {
  await addBudget();
  const alerts = [];
  for (const amount of [799.99, 0.01, 50, 149.99, 0.01, 100]) {
    alerts.push((await spend(amount)).budgetAlert?.status ?? null);
  }
  expect(alerts).toEqual([null, 'warning', null, null, 'exceeded', null]);
  const { budgets, summary } = await list();
  expect(budgets[0]).toMatchObject({ spent: 1100, remaining: -100, percentUsed: 110 });
  expect(summary).toEqual({ limitAmount: 1000, spent: 1100, remaining: -100 });
});

test('editing a transaction alerts too, lowering it does not', async () => {
  await addBudget();
  const { id } = (await spend(100)).transaction;
  const edit = async (body) => (await user.patch(`/transactions/${id}`, body)).body.data.budgetAlert;
  expect((await edit({ amount: 850 })).status).toBe('warning');
  expect(await edit({ note: 'same' })).toBeNull();
  expect(await edit({ amount: 10 })).toBeNull();
  await edit({ categoryId: transport, amount: 1200 });
  expect((await edit({ categoryId: food })).status).toBe('exceeded');
  await user.delete(`/transactions/${id}`);
  expect((await list()).budgets[0].spent).toBe(0);
});

test('one budget per category and month', async () => {
  const answers = await Promise.all([addBudget(), addBudget()]);
  expect(answers.map(({ status }) => status).sort()).toEqual([201, 409]);
  expect((await addBudget({ month: '2026-12' })).status).toBe(201);
});

test.each([
  ['zero', { limitAmount: 0 }, 'limitAmount'],
  ['negative', { limitAmount: -1 }, 'limitAmount'],
  ['3 decimals', { limitAmount: 1.234 }, 'limitAmount'],
  ['wrong month', { month: '2026-13' }, 'month'],
  ['no category', { categoryId: '' }, 'categoryId'],
])('refuses: %s', async (name, body, field) => {
  const response = await addBudget(body);
  expect(response.status).toBe(400);
  expect(errorsOf(response)).toHaveProperty(field);
});

test('refuses income categories and a list without month', async () => {
  expect((await addBudget({ categoryId: salary })).status).toBe(400);
  expect((await user.get('/budgets')).status).toBe(400);
});

test('changes the limit, deletes, and is private', async () => {
  const { id } = (await addBudget()).body.data.budget;
  const path = `/budgets/${id}`;
  expect((await other.patch(path, { limitAmount: 1 })).status).toBe(404);
  expect((await other.delete(path)).status).toBe(404);
  expect((await other.get(`/budgets?month=${MONTH}`)).body.data.budgets).toEqual([]);
  expect((await user.patch(path, { limitAmount: 5 })).body.data.budget.limitAmount).toBe(5);
  expect((await user.patch(path, { limitAmount: 5, month: '2026-12' })).status).toBe(400);
  expect((await user.delete(path)).status).toBe(200);
  expect((await user.delete(path)).status).toBe(404);
});

test('copies the month before, also over New Year, and keeps existing limits', async () => {
  await addBudget({ month: '2026-12' });
  await addBudget({ month: '2026-12', categoryId: transport });
  await addBudget({ month: '2027-01', limitAmount: 7 });
  const copy = async () =>
    (await user.post('/budgets/copy-previous', { month: '2027-01' })).body.data.copied;
  expect(await copy()).toBe(1);
  expect(await copy()).toBe(0);
  const limits = (await list('2027-01')).budgets.map(({ limitAmount }) => limitAmount).sort();
  expect(limits).toEqual([1000, 7]);
});

test('lists the most used budget first', async () => {
  await addBudget();
  await addBudget({ categoryId: transport, limitAmount: 100 });
  await spend(90, { categoryId: transport });
  await spend(500);
  expect((await list()).budgets.map(({ category }) => category.name)).toEqual(['Transport', 'Food']);
});
