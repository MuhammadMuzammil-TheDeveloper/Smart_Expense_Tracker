import * as budgetRepository from '../repositories/budget.repository.js';
import * as categoryRepository from '../repositories/category.repository.js';
import * as transactionRepository from '../repositories/transaction.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { roundMoney, toPaisa } from '../utils/money.js';
import { isDuplicateKeyError } from '../utils/mongoErrors.js';
import { getMonthOfDate, getMonthRange, getPreviousMonth } from '../utils/month.js';

// From mild to serious. The first alert comes at 80% of the limit, the second at 100%.
const STATUSES = ['ok', 'warning', 'exceeded'];
const WARNING_PERCENT = 80;
const LIMIT_PERCENT = 100;

const getStatus = (spent, limitAmount) => {
  // Compared in whole paisa, so exactly 80% counts as reached.
  const reached = (percent) => toPaisa(spent) * 100 >= toPaisa(limitAmount) * percent;
  if (reached(LIMIT_PERCENT)) return 'exceeded';
  if (reached(WARNING_PERCENT)) return 'warning';
  return 'ok';
};

const notFoundError = () => new ApiError(404, 'Budget not found');

const toPublicBudget = ({ id, month, limitAmount, categoryId: category }, spentAmount) => {
  const spent = roundMoney(spentAmount);
  return {
    id,
    month,
    limitAmount,
    spent,
    remaining: roundMoney(limitAmount - spent),
    percentUsed: Math.floor((toPaisa(spent) * 100) / toPaisa(limitAmount)),
    status: getStatus(spent, limitAmount),
    category: category && {
      id: category.id,
      name: category.name,
      type: category.type,
      icon: category.icon,
    },
  };
};

// Map of category id -> amount spent in that month
const getSpending = async (userId, month) => {
  const sums = await transactionRepository.sumExpensesByCategory(userId, getMonthRange(month));
  return new Map(sums.map(({ _id, total }) => [String(_id), total]));
};

const withSpending = async (userId, budget) => {
  const spending = await getSpending(userId, budget.month);
  return toPublicBudget(budget, spending.get(budget.categoryId?.id) ?? 0);
};

const ensureExpenseCategory = async (categoryId, userId) => {
  const category = await categoryRepository.findVisibleById(categoryId, userId);
  if (!category || category.type !== 'expense') {
    const message = category
      ? 'Budgets are for expense categories'
      : 'This category does not exist';
    throw new ApiError(400, message, [{ field: 'categoryId', message }]);
  }
};

export const listBudgets = async (userId, month) => {
  const [found, spending] = await Promise.all([
    budgetRepository.findByMonth(userId, month),
    getSpending(userId, month),
  ]);

  const budgets = found
    .map((budget) => toPublicBudget(budget, spending.get(budget.categoryId?.id) ?? 0))
    // The budgets that need attention come first.
    .sort((a, b) => b.spent / b.limitAmount - a.spent / a.limitAmount);

  const limitAmount = roundMoney(budgets.reduce((sum, budget) => sum + budget.limitAmount, 0));
  const spent = roundMoney(budgets.reduce((sum, budget) => sum + budget.spent, 0));

  return {
    month,
    budgets,
    summary: { limitAmount, spent, remaining: roundMoney(limitAmount - spent) },
  };
};

export const createBudget = async (userId, { categoryId, month, limitAmount }) => {
  await ensureExpenseCategory(categoryId, userId);

  let budget;
  try {
    budget = await budgetRepository.createBudget({ userId, categoryId, month, limitAmount });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      const message = 'This category already has a budget for this month';
      throw new ApiError(409, message, [{ field: 'categoryId', message }]);
    }
    throw error;
  }

  try {
    // The category can be deleted at the same moment. See deleteUnlessNeeded in category.service.js.
    await ensureExpenseCategory(categoryId, userId);
  } catch (error) {
    await budgetRepository.deleteOwned(budget.id, userId);
    throw error;
  }
  return withSpending(userId, budget);
};

export const updateBudget = async (id, userId, changes) => {
  const budget = await budgetRepository.updateOwned(id, userId, changes);
  if (!budget) throw notFoundError();
  return withSpending(userId, budget);
};

export const deleteBudget = async (id, userId) => {
  const { deletedCount } = await budgetRepository.deleteOwned(id, userId);
  if (deletedCount === 0) throw notFoundError();
};

export const copyPreviousMonth = (userId, month) =>
  budgetRepository.copyMonth(userId, getPreviousMonth(month), month);

// The budget a transaction counts towards, or null when there is none.
export const getBudgetForTransaction = async (userId, { categoryId, date }) => {
  const budget = await budgetRepository.findOne(userId, getMonthOfDate(date), categoryId);
  return budget && withSpending(userId, budget);
};

// Returns the budget when a change has just moved it to a more serious status, otherwise null.
// This way the user is alerted once at 80% and once at 100%, not with every expense after that.
export const getNewAlert = (before, after) => {
  if (!after) return null;
  const isWorse = STATUSES.indexOf(after.status) > STATUSES.indexOf(before?.status ?? 'ok');
  return isWorse ? after : null;
};
