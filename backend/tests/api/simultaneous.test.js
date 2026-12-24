import mongoose from 'mongoose';
import { createUser, dayFromToday, getCategoryId, PASSWORD, useTestDatabase } from '../helpers.js';

useTestDatabase();

const ROUNDS = 15;
const month = dayFromToday(0).slice(0, 7);

// Records whose category no longer exists
const countOrphans = async (name) => {
  const records = await mongoose.models[name].find();
  const ids = new Set((await mongoose.models.Category.find()).map(({ id }) => id));
  return records.filter(({ categoryId }) => !ids.has(String(categoryId))).length;
};

const createCategory = async (user, name) =>
  (await user.post('/categories', { name, type: 'expense' })).body.data.category.id;

test('a category deleted while it gets a transaction leaves no transaction without category', async () => {
  const user = await createUser();
  for (let round = 0; round < ROUNDS; round += 1) {
    const categoryId = await createCategory(user, `New ${round}`);
    const [created, deleted] = await Promise.all([
      user.post('/transactions', { categoryId, amount: 5, date: dayFromToday(0) }),
      user.delete(`/categories/${categoryId}`),
    ]);
    expect([201, 400]).toContain(created.status);
    expect([200, 409]).toContain(deleted.status);
  }
  expect(await countOrphans('Transaction')).toBe(0);
});

test('a category deleted while a transaction moves to it gives the old values back', async () => {
  const user = await createUser();
  const food = await getCategoryId(user, 'Food');
  for (let round = 0; round < ROUNDS; round += 1) {
    const categoryId = await createCategory(user, `Move ${round}`);
    const { body } = await user.post('/transactions', {
      categoryId: food,
      amount: 5,
      date: dayFromToday(0),
      note: 'old',
    });
    const { id } = body.data.transaction;
    const [moved] = await Promise.all([
      user.patch(`/transactions/${id}`, { categoryId, amount: 9, note: 'new' }),
      user.delete(`/categories/${categoryId}`),
    ]);
    const after = (await user.get(`/transactions/${id}`)).body.data.transaction;
    expect(after).toMatchObject(
      moved.status === 200
        ? { amount: 9, note: 'new', category: { id: categoryId } }
        : { amount: 5, note: 'old', category: { id: food } }
    );
  }
  expect(await countOrphans('Transaction')).toBe(0);
});

test('a category deleted while it gets a budget leaves no budget without category', async () => {
  const user = await createUser();
  for (let round = 0; round < ROUNDS; round += 1) {
    const categoryId = await createCategory(user, `Budget ${round}`);
    await Promise.all([
      user.post('/budgets', { categoryId, month, limitAmount: 100 }),
      user.delete(`/categories/${categoryId}`),
    ]);
  }
  expect(await countOrphans('Budget')).toBe(0);
});

test('two password changes at the same moment: only one wins', async () => {
  const user = await createUser();
  const answers = await Promise.all(
    ['newpass111', 'newpass222'].map((newPassword) =>
      user.post('/auth/change-password', { currentPassword: PASSWORD, newPassword })
    )
  );
  expect(answers.map(({ status }) => status).sort()).toEqual([200, 401]);
});
