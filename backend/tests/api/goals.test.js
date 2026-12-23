import mongoose from 'mongoose';
import { createUser, dayFromToday, errorsOf, UNKNOWN_ID, useTestDatabase } from '../helpers.js';

useTestDatabase();

let user;
let other;
beforeEach(async () => {
  [user, other] = [await createUser(), await createUser()];
});

const nextYear = `${new Date().getUTCFullYear() + 1}${dayFromToday(0).slice(4)}`.replace('02-29', '02-28');
const add = (body) =>
  user.post('/goals', { title: 'Laptop', targetAmount: 120000, targetDate: nextYear, ...body });
const addGoal = async (body) => (await add(body)).body.data.goal;
// The API refuses past dates, so an overdue goal has to be made in the database.
const makeOverdue = (id) =>
  mongoose.models.Goal.updateOne({ _id: id }, { targetDate: new Date('2025-01-01') });

test('calculates progress and the monthly saving', async () => {
  const { status, body } = await add({ savedAmount: 30000 });
  expect(status).toBe(201);
  expect(body.data.goal).toMatchObject({
    title: 'Laptop',
    targetDate: nextYear,
    remaining: 90000,
    percentSaved: 25,
    status: 'active',
    monthsLeft: 12,
    monthlySaving: 7500,
  });
  expect(JSON.stringify(body)).not.toContain('userId');
});

test('savings start at 0 and today is allowed as the date', async () =>
  expect(await addGoal({ targetDate: dayFromToday(0) })).toMatchObject({
    savedAmount: 0,
    monthsLeft: 1,
    monthlySaving: 120000,
  }));

test.each([
  ['blank title', { title: '  ' }, 'title'],
  ['long title', { title: 'a'.repeat(61) }, 'title'],
  ['zero target', { targetAmount: 0 }, 'targetAmount'],
  ['negative target', { targetAmount: -1 }, 'targetAmount'],
  ['3 decimals', { targetAmount: 1.234 }, 'targetAmount'],
  ['too large', { targetAmount: 1e10 }, 'targetAmount'],
  ['negative savings', { savedAmount: -1 }, 'savedAmount'],
  ['yesterday', { targetDate: dayFromToday(-1) }, 'targetDate'],
  ['impossible date', { targetDate: '2027-02-30' }, 'targetDate'],
  ['far future', { targetDate: '2101-01-01' }, 'targetDate'],
  ['no date', { targetDate: '' }, 'targetDate'],
  ['own status', { status: 'reached' }, 'status'],
])('refuses: %s', async (name, body, field) => {
  const response = await add(body);
  expect(response.status).toBe(400);
  expect(errorsOf(response)).toHaveProperty(field);
});

describe('adding savings', () => {
  const save = (id, amount) => user.post(`/goals/${id}/savings`, { amount });

  test('adds up exactly and reaches the goal', async () => {
    const { id } = await addGoal({ targetAmount: 1 });
    await save(id, 0.1);
    expect((await save(id, 0.2)).body.data.goal).toMatchObject({ savedAmount: 0.3, percentSaved: 30 });
    expect((await save(id, 0.69)).body.data.goal).toMatchObject({ percentSaved: 99, status: 'active' });
    expect((await save(id, 5)).body.data.goal).toMatchObject({
      savedAmount: 5.99,
      remaining: 0,
      status: 'reached',
      monthlySaving: 0,
    });
  });

  test('ten deposits at the same moment all count', async () => {
    const { id } = await addGoal();
    await Promise.all(Array.from({ length: 10 }, () => save(id, 10.01)));
    expect((await user.get('/goals')).body.data.goals[0].savedAmount).toBe(100.1);
  });

  test('refuses wrong amounts and unknown goals', async () => {
    const { id } = await addGoal();
    for (const amount of [0, -5, 1.234, '', 'abc']) expect((await save(id, amount)).status).toBe(400);
    expect((await save(UNKNOWN_ID, 5)).status).toBe(404);
    expect((await save('1', 5)).status).toBe(400);
  });

  test('never exceeds the largest amount', async () => {
    const { id } = await addGoal({ savedAmount: 999999999.99 });
    expect((await save(id, 1)).status).toBe(400);
  });
});

test('edits single fields and recalculates', async () => {
  const { id } = await addGoal();
  const path = `/goals/${id}`;
  expect((await user.patch(path, { targetAmount: 240000 })).body.data.goal).toMatchObject({
    title: 'Laptop',
    monthlySaving: 20000,
  });
  expect((await user.patch(path, { savedAmount: 240000 })).body.data.goal.status).toBe('reached');
  expect((await user.patch(path, { targetDate: dayFromToday(-1) })).status).toBe(400);
  expect((await user.patch(path, {})).status).toBe(400);
});

test('an overdue goal can be edited without choosing a new date', async () => {
  const { id } = await addGoal();
  await makeOverdue(id);
  const { body } = await user.patch(`/goals/${id}`, { title: 'New', targetDate: '2025-01-01' });
  expect(body.data.goal).toMatchObject({ title: 'New', status: 'overdue', monthlySaving: 0, monthsLeft: 0 });
});

test('lists overdue first and reached last, with totals', async () => {
  await addGoal({ title: 'Done', targetAmount: 100, savedAmount: 150 });
  await addGoal({ title: 'Later' });
  await addGoal({ title: 'Soon', targetAmount: 50, targetDate: dayFromToday(1) });
  const late = await addGoal({ title: 'Late', targetAmount: 10 });
  await makeOverdue(late.id);
  const { goals, summary } = (await user.get('/goals')).body.data;
  expect(goals.map(({ title }) => title)).toEqual(['Late', 'Soon', 'Later', 'Done']);
  expect(summary).toEqual({
    targetAmount: 120160,
    savedAmount: 150,
    remaining: 120060,
    monthlySaving: 10050,
  });
});

test('is private and can be deleted once', async () => {
  const { id } = await addGoal();
  const path = `/goals/${id}`;
  expect((await other.get('/goals')).body.data.goals).toEqual([]);
  expect((await other.patch(path, { title: 'X' })).status).toBe(404);
  expect((await other.post(`${path}/savings`, { amount: 1 })).status).toBe(404);
  expect((await other.delete(path)).status).toBe(404);
  expect((await user.delete(path)).status).toBe(200);
  expect((await user.delete(path)).status).toBe(404);
});
