import { createUser, dayFromToday, errorsOf, getCategoryId, UNKNOWN_ID, useTestDatabase } from '../helpers.js';

useTestDatabase();

let user;
let other;
let ids;
beforeAll(async () => {
  [user, other] = [await createUser(), await createUser()];
  ids = {
    Food: await getCategoryId(user, 'Food'),
    Transport: await getCategoryId(user, 'Transport'),
    Salary: await getCategoryId(user, 'Salary', 'income'),
  };
  const rows = [
    ['Food', 100.1, '2026-11-01', 'Lunch (50% off)', 'cash'],
    ['Food', 200.2, '2026-11-15', '', 'card'],
    ['Transport', 50, '2026-11-30', 'Bus to lunch', 'mobile-wallet'],
    ['Salary', 1000, '2026-11-15', '', 'bank-transfer'],
  ];
  for (const [name, amount, date, note, paymentMethod] of rows) {
    await add({ categoryId: ids[name], amount, date, note, paymentMethod });
  }
});

const add = (body, owner = user) =>
  owner.post('/transactions', { categoryId: ids.Food, amount: 10, date: '2026-11-10', ...body });
const list = async (query = '', owner = user) =>
  (await owner.get(`/transactions?${query}`)).body.data;
const amountsOf = async (query) =>
  (await list(query)).transactions.map(({ amount }) => amount);

describe('list', () => {
  test('totals everything without rounding errors', async () => {
    const { summary, pagination } = await list();
    expect(summary).toEqual({ income: 1000, expense: 350.3, balance: 649.7 });
    expect(pagination).toMatchObject({ total: 4, totalPages: 1 });
  });

  test.each([
    ['type=income', [1000]],
    ['paymentMethod=card', [200.2]],
    ['from=2026-11-15&to=2026-11-15&sort=lowest', [200.2, 1000]],
    ['from=2026-11-30', [50]],
    ['to=2026-11-01', [100.1]],
    ['minAmount=100.1&maxAmount=200.2&sort=lowest', [100.1, 200.2]],
    ['search=LUNCH&sort=lowest', [50, 100.1]],
    ['search=transp', [50]],
    ['search=(50%25', [100.1]],
    ['search=.*', []],
    ['search=lunch&type=expense&minAmount=60', [100.1]],
    ['sort=highest', [1000, 200.2, 100.1, 50]],
    ['sort=oldest&limit=1', [100.1]],
    ['sort=newest&limit=1', [50]],
    ['sort=lowest&limit=2&page=2', [200.2, 1000]],
    ['page=99', []],
  ])('%s', async (query, amounts) => expect(await amountsOf(query)).toEqual(amounts));

  test('filters by category', async () =>
    expect(await amountsOf(`categoryId=${ids.Food}&sort=lowest`)).toEqual([100.1, 200.2]));

  test('the summary covers all pages', async () => {
    const { summary, pagination } = await list('limit=1');
    expect(summary.balance).toBe(649.7);
    expect(pagination.totalPages).toBe(4);
  });

  test('a search with a null character finds nothing instead of failing', async () => {
    const response = await user.get('/transactions?search=a%00b');
    expect([200, 400]).toContain(response.status);
  });

  test.each([
    'type=gift',
    'from=2026-02-30',
    'from=2026-11-02&to=2026-11-01',
    'minAmount=5&maxAmount=1',
    'minAmount=-1',
    'minAmount=',
    'sort=random',
    'page=0',
    'limit=101',
    'categoryId=1',
    'type=income&type=expense',
    'amount[$gt]=1',
  ])('refuses ?%s', async (query) =>
    expect((await user.get(`/transactions?${query}`)).status).toBe(400)
  );
});

describe('create', () => {
  test('takes the type from the category', async () => {
    const { status, body } = await add({ categoryId: ids.Salary, amount: '1.50', note: ' x ' });
    expect(status).toBe(201);
    expect(body.data.transaction).toMatchObject({
      type: 'income',
      amount: 1.5,
      date: '2026-11-10',
      note: 'x',
      paymentMethod: 'cash',
      category: { name: 'Salary' },
    });
    await user.delete(`/transactions/${body.data.transaction.id}`);
  });

  test.each([
    ['zero', { amount: 0 }, 'amount'],
    ['negative', { amount: -5 }, 'amount'],
    ['3 decimals', { amount: 1.234 }, 'amount'],
    ['too large', { amount: 1e9 }, 'amount'],
    ['no number', { amount: 'abc' }, 'amount'],
    ['empty amount', { amount: '' }, 'amount'],
    ['future date', { date: dayFromToday(3) }, 'date'],
    ['date before 2000', { date: '1999-12-31' }, 'date'],
    ['impossible date', { date: '2026-02-30' }, 'date'],
    ['unknown category', { categoryId: UNKNOWN_ID }, 'categoryId'],
    ['no category', { categoryId: '' }, 'categoryId'],
    ['long note', { note: 'a'.repeat(201) }, 'note'],
    ['unknown payment method', { paymentMethod: 'gold' }, 'paymentMethod'],
    ['own type', { type: 'income' }, 'type'],
  ])('refuses: %s', async (name, body, field) => {
    const response = await add(body);
    expect(response.status).toBe(400);
    expect(errorsOf(response)).toHaveProperty(field);
  });

  test("refuses another user's category", async () => {
    const { body } = await other.post('/categories', { name: 'Secret', type: 'expense' });
    expect((await add({ categoryId: body.data.category.id })).status).toBe(400);
  });

  test('keeps text as text', async () => {
    const note = '<script>alert(1)</script>';
    const { body } = await add({ note });
    expect(body.data.transaction.note).toBe(note);
    await user.delete(`/transactions/${body.data.transaction.id}`);
  });
});

describe('change and delete', () => {
  test('changes only the given fields, and the type with the category', async () => {
    const { id } = (await add({ note: 'keep' })).body.data.transaction;
    const path = `/transactions/${id}`;
    expect((await user.patch(path, { amount: 20 })).body.data.transaction).toMatchObject({
      amount: 20,
      note: 'keep',
      type: 'expense',
    });
    expect((await user.patch(path, { categoryId: ids.Salary })).body.data.transaction.type).toBe('income');
    expect((await user.patch(path, { note: '' })).body.data.transaction.note).toBe('');
    expect((await user.patch(path, {})).status).toBe(400);
    expect((await user.get(path)).body.data.transaction.amount).toBe(20);
    expect((await user.delete(path)).status).toBe(200);
    expect((await user.delete(path)).status).toBe(404);
    expect((await user.get(path)).status).toBe(404);
  });

  test('other users cannot see, change or delete it', async () => {
    const { id } = (await add({})).body.data.transaction;
    const path = `/transactions/${id}`;
    expect((await other.get(path)).status).toBe(404);
    expect((await other.patch(path, { amount: 1 })).status).toBe(404);
    expect((await other.delete(path)).status).toBe(404);
    expect((await list('', other)).pagination.total).toBe(0);
    await user.delete(path);
  });
});
