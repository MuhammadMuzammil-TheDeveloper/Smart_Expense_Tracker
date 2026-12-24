import * as categoryRepository from '../repositories/category.repository.js';
import * as transactionRepository from '../repositories/transaction.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { formatCalendarDate } from '../utils/calendarDate.js';
import { roundMoney } from '../utils/money.js';
import { getBudgetForTransaction, getNewAlert } from './budget.service.js';

const notFoundError = () => new ApiError(404, 'Transaction not found');

const toPublicTransaction = ({ id, type, amount, date, note, paymentMethod, categoryId }) => ({
  id,
  type,
  amount,
  date: formatCalendarDate(date),
  note,
  paymentMethod,
  // The repository has replaced the id by the category itself.
  category: categoryId && {
    id: categoryId.id,
    name: categoryId.name,
    type: categoryId.type,
    icon: categoryId.icon,
  },
});

// Finds a default category or one of the user's own.
const getUsableCategory = async (categoryId, userId) => {
  const category = await categoryRepository.findVisibleById(categoryId, userId);
  if (!category) {
    const message = 'This category does not exist';
    throw new ApiError(400, message, [{ field: 'categoryId', message }]);
  }
  return category;
};

// Call after saving: runs "undo" when the category was deleted at the same moment.
// category.service.js has the other half of this check.
const undoIfCategoryIsGone = async (categoryId, userId, undo) => {
  try {
    await getUsableCategory(categoryId, userId);
  } catch (error) {
    await undo();
    throw error;
  }
};

// The search text matches the note or the name of the category.
const withSearchCategories = async (userId, { search, ...filter }) => {
  if (!search) return filter;

  const categories = await categoryRepository.findVisible(userId);
  const text = search.toLowerCase();
  const categoryIds = categories
    .filter(({ name }) => name.toLowerCase().includes(text))
    .map(({ id }) => id);

  return { ...filter, search: { text: search, categoryIds } };
};

// Returns one page of transactions, and the totals of everything that matches the filter.
export const listTransactions = async (userId, { sort, page, limit, ...query }) => {
  const filter = await withSearchCategories(userId, query);
  const [transactions, sums] = await Promise.all([
    transactionRepository.findPage(userId, filter, { sort, page, limit }),
    transactionRepository.sumByType(userId, filter),
  ]);

  const sumOf = (type) => sums.find(({ _id }) => _id === type)?.total ?? 0;
  const income = roundMoney(sumOf('income'));
  const expense = roundMoney(sumOf('expense'));
  const total = sums.reduce((count, sum) => count + sum.count, 0);

  return {
    transactions: transactions.map(toPublicTransaction),
    summary: { income, expense, balance: roundMoney(income - expense) },
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getTransaction = async (id, userId) => {
  const transaction = await transactionRepository.findOwnedById(id, userId);
  if (!transaction) throw notFoundError();
  return toPublicTransaction(transaction);
};

// Runs "save" and finds out whether it pushed a budget to 80% or 100%.
const saveAndCheckBudget = async (userId, target, save) => {
  const before = await getBudgetForTransaction(userId, target);
  const transaction = await save();
  if (!transaction) throw notFoundError();

  // Without a budget there is nothing to compare.
  const after = before && (await getBudgetForTransaction(userId, target));
  return {
    transaction: toPublicTransaction(transaction),
    budgetAlert: getNewAlert(before, after),
  };
};

export const createTransaction = async (userId, values) => {
  const { type } = await getUsableCategory(values.categoryId, userId);

  return saveAndCheckBudget(userId, values, async () => {
    const transaction = await transactionRepository.createTransaction({ ...values, userId, type });
    await undoIfCategoryIsGone(values.categoryId, userId, () =>
      transactionRepository.deleteOwned(transaction.id, userId)
    );
    return transaction;
  });
};

export const updateTransaction = async (id, userId, values) => {
  const current = await transactionRepository.findOwnedById(id, userId);
  if (!current) throw notFoundError();

  const changes = { ...values };
  if (values.categoryId) {
    // A new category can turn an expense into an income and the other way round.
    changes.type = (await getUsableCategory(values.categoryId, userId)).type;
  }

  // The budget it counts towards after the change.
  const target = {
    categoryId: values.categoryId ?? current.categoryId?.id,
    date: values.date ?? current.date,
  };
  return saveAndCheckBudget(userId, target, async () => {
    const transaction = await transactionRepository.updateOwned(id, userId, changes);
    if (transaction && values.categoryId) {
      await undoIfCategoryIsGone(values.categoryId, userId, () => {
        const { type, amount, date, note, paymentMethod, categoryId } = current;
        const previous = { type, amount, date, note, paymentMethod, categoryId: categoryId?.id };
        return transactionRepository.updateOwned(id, userId, previous);
      });
    }
    return transaction;
  });
};

export const deleteTransaction = async (id, userId) => {
  const { deletedCount } = await transactionRepository.deleteOwned(id, userId);
  if (deletedCount === 0) throw notFoundError();
};
