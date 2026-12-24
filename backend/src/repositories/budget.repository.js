import { Budget } from '../models/budget.model.js';

const CATEGORY_FIELDS = 'name type icon';

export const findByMonth = (userId, month) =>
  Budget.find({ userId, month }).populate('categoryId', CATEGORY_FIELDS);

export const findOne = (userId, month, categoryId) =>
  Budget.findOne({ userId, month, categoryId }).populate('categoryId', CATEGORY_FIELDS);

export const createBudget = async (budgetData) => {
  const budget = await Budget.create(budgetData);
  return budget.populate('categoryId', CATEGORY_FIELDS);
};

export const updateOwned = (id, userId, changes) =>
  Budget.findOneAndUpdate({ _id: id, userId }, changes, {
    returnDocument: 'after',
    runValidators: true,
  }).populate('categoryId', CATEGORY_FIELDS);

export const deleteOwned = (id, userId) => Budget.deleteOne({ _id: id, userId });

export const deleteByCategory = (userId, categoryId) => Budget.deleteMany({ userId, categoryId });

// Copies the limits of one month to another and returns how many were added.
// Categories that already have a budget in the target month keep it.
export const copyMonth = async (userId, fromMonth, toMonth) => {
  const source = await Budget.find({ userId, month: fromMonth });
  if (source.length === 0) return 0;

  const { upsertedCount } = await Budget.bulkWrite(
    source.map(({ categoryId, limitAmount }) => ({
      updateOne: {
        filter: { userId, month: toMonth, categoryId },
        update: { $setOnInsert: { limitAmount } },
        upsert: true,
      },
    }))
  );
  return upsertedCount;
};

// Whether any user has a budget for this category.
export const existsForCategory = (categoryId) => Budget.exists({ categoryId });

export const countAll = () => Budget.estimatedDocumentCount();
