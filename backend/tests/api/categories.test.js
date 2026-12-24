import { createUser, dayFromToday, errorsOf, getCategoryId, UNKNOWN_ID, useTestDatabase } from '../helpers.js';

useTestDatabase();

let user;
let other;
beforeAll(async () => {
  [user, other] = [await createUser(), await createUser()];
});

const add = (body, owner = user) => owner.post('/categories', { type: 'expense', ...body });
const namesOf = async (owner, query = '') =>
  (await owner.get(`/categories${query}`)).body.data.categories.map(({ name }) => name);

test('a new user sees the 13 defaults', async () => {
  const { categories } = (await user.get('/categories')).body.data;
  expect(categories).toHaveLength(13);
  expect(categories.every(({ isDefault }) => isDefault)).toBe(true);
});

test('filters by type', async () => {
  const { categories } = (await user.get('/categories?type=income')).body.data;
  expect(categories.every(({ type }) => type === 'income')).toBe(true);
  expect((await user.get('/categories?type=other')).status).toBe(400);
});

test('adds a private category and tidies its name', async () => {
  const { status, body } = await add({ name: '  Pet   food ', icon: 'paw-print' });
  expect(status).toBe(201);
  expect(body.data.category).toMatchObject({ name: 'Pet food', icon: 'paw-print', isDefault: false });
  expect(await namesOf(user)).toContain('Pet food');
  expect(await namesOf(other)).not.toContain('Pet food');
});

test('names are unique per user and type', async () => {
  expect((await add({ name: 'PET FOOD' })).status).toBe(409);
  expect((await add({ name: 'food' })).status).toBe(409);
  expect((await add({ name: 'Pet food', type: 'income' })).status).toBe(201);
  expect((await add({ name: 'Pet food' }, other)).status).toBe(201);
});

test.each([
  ['blank name', { name: '  ' }, 'name'],
  ['long name', { name: 'a'.repeat(31) }, 'name'],
  ['unknown type', { name: 'X', type: 'gift' }, 'type'],
  ['unknown icon', { name: 'X', icon: 'rocket' }, 'icon'],
  ['foreign owner', { name: 'X', userId: UNKNOWN_ID }, 'userId'],
])('refuses: %s', async (name, body, field) => {
  const response = await add(body);
  expect(response.status).toBe(400);
  expect(errorsOf(response)).toHaveProperty(field);
});

test('renames, but never changes the type', async () => {
  const { id } = (await add({ name: 'Books' })).body.data.category;
  expect((await user.patch(`/categories/${id}`, { name: 'books' })).status).toBe(200);
  expect((await user.patch(`/categories/${id}`, { name: 'Food' })).status).toBe(409);
  expect((await user.patch(`/categories/${id}`, { name: 'Pet food' })).status).toBe(409);
  expect((await user.patch(`/categories/${id}`, { type: 'income' })).status).toBe(400);
  expect((await user.patch(`/categories/${id}`, {})).status).toBe(400);
});

test('defaults and foreign categories are protected', async () => {
  const food = await getCategoryId(user, 'Food');
  const { id } = (await add({ name: 'Mine' })).body.data.category;
  expect((await user.patch(`/categories/${food}`, { name: 'X' })).status).toBe(403);
  expect((await user.delete(`/categories/${food}`)).status).toBe(403);
  expect((await other.patch(`/categories/${id}`, { name: 'X' })).status).toBe(404);
  expect((await other.delete(`/categories/${id}`)).status).toBe(404);
  expect((await user.delete('/categories/123')).status).toBe(400);
});

test('deletes only what is not in use, together with its budgets', async () => {
  const { id } = (await add({ name: 'Trips' })).body.data.category;
  const expense = await user.post('/transactions', {
    categoryId: id,
    amount: 5,
    date: dayFromToday(0),
  });
  await user.post('/budgets', { categoryId: id, month: '2026-12', limitAmount: 100 });

  const refused = await user.delete(`/categories/${id}`);
  expect(refused.status).toBe(409);
  expect(refused.body.message).toContain('1 transaction uses');

  await user.delete(`/transactions/${expense.body.data.transaction.id}`);
  expect((await user.delete(`/categories/${id}`)).status).toBe(200);
  expect((await user.delete(`/categories/${id}`)).status).toBe(404);
  expect((await user.get('/budgets?month=2026-12')).body.data.budgets).toHaveLength(0);
});

test('refuses a name that nobody can see, and removes hidden characters', async () => {
  const user = await createUser();
  const create = (name) => user.post('/categories', { name, type: 'expense' });
  for (const name of ['\u200b\u200b', '\u3164', '\u2800', '\u200d', '\ufeff ']) {
    expect((await create(name)).status).toBe(400);
  }
  expect((await create('Pe\u200bts')).body.data.category.name).toBe('Pets');
  expect((await create('Fo\u200bod')).status).toBe(409);
  // Urdu needs the zero-width non-joiner, some emoji need the joiner.
  expect((await create('گھر\u200cکا')).body.data.category.name).toBe('گھر\u200cکا');
});
