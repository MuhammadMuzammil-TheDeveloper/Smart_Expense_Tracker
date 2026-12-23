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
    Bills: await getCategoryId(user, 'Bills'),
    Salary: await getCategoryId(user, 'Salary', 'income'),
  };
  const rows = [
    ['Salary', 1000, '2026-11-01', ''],
    ['Food', 0.2, '2026-11-30', 'چائے, "chai"\nand cake'],
    ['Food', 0.1, '2026-11-15', '=1+1'],
    ['Bills', 99.7, '2026-11-15', '-20% off'],
    // Outside November
    ['Bills', 5000, '2026-10-31', 'october'],
    ['Bills', 5000, '2026-12-01', 'december'],
  ];
  for (const [name, amount, date, note] of rows) {
    await user.post('/transactions', { categoryId: ids[name], amount, date, note });
  }
  await user.post('/budgets', { categoryId: ids.Food, month: '2026-11', limitAmount: 50 });
});

const load = async (query, owner = user) => (await owner.get(`/reports?${query}`)).body.data.report;

// Collects a file as bytes, whatever its type.
const download = (path, owner = user) =>
  owner
    .get(path)
    .buffer(true)
    .parse((res, done) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => done(null, Buffer.concat(chunks)));
    });
const countPages = (pdf) => pdf.toString('latin1').match(/\/Type \/Page\b/g).length;

test('summarises a month, with its first and last day and its budgets', async () => {
  const report = await load('month=2026-11');
  expect(report).toMatchObject({
    from: '2026-11-01',
    to: '2026-11-30',
    month: '2026-11',
    fileName: 'expense-report-2026-11',
    summary: { income: 1000, expense: 100, balance: 900 },
    transactionCount: 4,
    incomeCategories: [{ name: 'Salary', amount: 1000, count: 1, percent: 100 }],
    expenseCategories: [
      { name: 'Bills', amount: 99.7, count: 1, percent: 99.7 },
      { name: 'Food', amount: 0.3, count: 2, percent: 0.3 },
    ],
    budgets: [{ limitAmount: 50, spent: 0.3, remaining: 49.7 }],
  });
});

test('summarises any range of days, without budgets', async () => {
  const report = await load('from=2026-11-15&to=2026-12-01');
  expect(report).toMatchObject({
    month: null,
    fileName: 'expense-report-2026-11-15-to-2026-12-01',
    summary: { income: 0, expense: 5100, balance: -5100 },
    transactionCount: 4,
    budgets: [],
  });
  expect(await load('from=2026-11-01&to=2026-11-30')).toEqual(await load('month=2026-11'));
  expect((await load('from=2026-10-31&to=2026-10-31')).summary.expense).toBe(5000);
});

test('exports the transactions as CSV, oldest first', async () => {
  const response = await download('/reports/csv?month=2026-11');
  expect(response.status).toBe(200);
  expect(response.headers['content-type']).toBe('text/csv; charset=utf-8');
  expect(response.headers['content-disposition']).toBe(
    'attachment; filename=expense-report-2026-11.csv'
  );
  expect(response.body.toString('utf8')).toBe(
    [
      '\ufeff"Date","Type","Category","Amount","Payment method","Note"',
      '"2026-11-01","income","Salary",1000,"cash",""',
      // Notes that a spreadsheet would run as a formula start with an apostrophe.
      `"2026-11-15","expense","Food",0.1,"cash","'=1+1"`,
      `"2026-11-15","expense","Bills",99.7,"cash","'-20% off"`,
      '"2026-11-30","expense","Food",0.2,"cash","چائے, ""chai""\nand cake"',
    ].join('\r\n')
  );
});

test('exports a PDF', async () => {
  const response = await download('/reports/pdf?month=2026-11');
  expect(response.status).toBe(200);
  expect(response.headers['content-type']).toBe('application/pdf');
  expect(response.headers['content-disposition']).toBe(
    'attachment; filename=expense-report-2026-11.pdf'
  );
  expect(response.body.subarray(0, 5).toString()).toBe('%PDF-');
  expect(countPages(response.body)).toBe(1);
});

test('creates files for a period without transactions', async () => {
  const csv = await download('/reports/csv?month=2020-01');
  expect(csv.body.toString('utf8').trim()).toBe(
    '\ufeff"Date","Type","Category","Amount","Payment method","Note"'.trim()
  );
  expect(countPages((await download('/reports/pdf?month=2020-01')).body)).toBe(1);
});

test('never contains the records of another user', async () => {
  expect(await load('month=2026-11', other)).toMatchObject({ transactionCount: 0, budgets: [] });
  const csv = await download('/reports/csv?month=2026-11', other);
  expect(csv.body.toString('utf8')).not.toContain('Salary');
});

test.each([
  ['no period', ''],
  ['only a start date', 'from=2026-11-01'],
  ['only an end date', 'to=2026-11-01'],
  ['a month and dates', 'month=2026-11&from=2026-11-01&to=2026-11-02'],
  ['a month and an end date', 'month=2026-11&to=2026-11-02'],
  ['a wrong month', 'month=2026-13'],
  ['a day that does not exist', 'from=2026-02-30&to=2026-03-01'],
  ['reversed dates', 'from=2026-11-02&to=2026-11-01'],
  ['more than 366 days', 'from=2025-01-01&to=2026-01-02'],
])('refuses %s', async (name, query) => {
  for (const path of ['/reports', '/reports/pdf', '/reports/csv']) {
    const { status, body } = await user.get(`${path}?${query}`);
    expect(status).toBe(400);
    expect(body.errors[0].message).toBeTruthy();
  }
});

test('accepts a whole leap year', async () => {
  expect((await user.get('/reports?from=2024-01-01&to=2024-12-31')).status).toBe(200);
});

describe('with many transactions', () => {
  const addTransactions = async (count) => {
    const busy = await createUser();
    const userId = new mongoose.Types.ObjectId(busy.id);
    await mongoose.models.Transaction.insertMany(
      Array.from({ length: count }, (_, index) => ({
        userId,
        categoryId: ids.Food,
        type: 'expense',
        amount: 1,
        note: `Lunch number ${index}`,
        date: new Date(Date.UTC(2026, index % 12, 1 + (index % 28))),
      }))
    );
    return busy;
  };

  // Takes well under 1 second alone. The limit is higher because other test files run meanwhile.
  test('exports 1,000 of them as PDF without a long wait', async () => {
    const busy = await addTransactions(1000);
    const start = performance.now();
    const { status, body } = await download('/reports/pdf?from=2026-01-01&to=2026-12-31', busy);
    expect(performance.now() - start).toBeLessThan(10000);
    expect(status).toBe(200);
    expect(countPages(body)).toBeGreaterThan(20);
  }, 20000);

  test('refuses more than 5,000 for a file, but still shows the summary', async () => {
    const busy = await addTransactions(5001);
    const range = 'from=2026-01-01&to=2026-12-31';
    const { status, body } = await busy.get(`/reports/pdf?${range}`);
    expect(status).toBe(400);
    expect(body.message).toContain('Choose a shorter one');
    expect((await load(range, busy)).transactionCount).toBe(5001);
  });
});
