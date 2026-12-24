import * as budgetRepository from '../repositories/budget.repository.js';
import * as categoryRepository from '../repositories/category.repository.js';
import * as goalRepository from '../repositories/goal.repository.js';
import * as transactionRepository from '../repositories/transaction.repository.js';
import * as userRepository from '../repositories/user.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { getMonthOfDate, getMonthRange, listMonths } from '../utils/month.js';
import { listDefaultCategories } from './category.service.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const ACTIVE_DAYS = 30;
const SIGNUP_MONTHS = 6;
const TOP_CATEGORIES = 5;
const ACTIVE_ADMINS = { role: 'ADMIN', status: 'active' };

// Admins see who uses the application and how much, but never amounts, notes or other records.
const toAdminUser = ({ id, name, email, role, isBlocked, createdAt }, transactionCount) => ({
  id,
  name,
  email,
  role,
  isBlocked,
  createdAt,
  transactionCount,
});

export const listUsers = async ({ page, limit, ...filter }) => {
  const [users, total] = await Promise.all([
    userRepository.findPage(filter, { page, limit }),
    userRepository.countMatching(filter),
  ]);
  const counts = await transactionRepository.countByUsers(users.map(({ _id }) => _id));

  return {
    users: users.map((user) =>
      toAdminUser(user, counts.find(({ _id }) => String(_id) === user.id)?.count ?? 0)
    ),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

// changes: { role, isBlocked }, at least one of them
export const updateUser = async (id, adminId, changes) => {
  // Otherwise the last admin could lock everybody out of the admin area.
  if (id === adminId) {
    throw new ApiError(403, 'You cannot change your own role or block yourself');
  }

  const before = await userRepository.findById(id);
  const user = before && (await userRepository.updateAccess(id, changes));
  if (!user) throw new ApiError(404, 'User not found');

  // Two admins can remove each other at the same moment. Checked after the change, because
  // a check before it would not see the change of the other admin.
  const removesAdmin = changes.role === 'USER' || changes.isBlocked;
  if (removesAdmin && (await userRepository.countMatching(ACTIVE_ADMINS)) === 0) {
    await userRepository.updateAccess(id, { role: before.role, isBlocked: before.isBlocked });
    throw new ApiError(409, 'At least one admin must remain');
  }

  const [entry] = await transactionRepository.countByUsers([user._id]);
  return toAdminUser(user, entry?.count ?? 0);
};

const getSignups = async (currentMonth) => {
  const [year, monthNumber] = currentMonth.split('-').map(Number);
  const firstMonth = getMonthOfDate(new Date(Date.UTC(year, monthNumber - SIGNUP_MONTHS, 1)));
  const counts = await userRepository.countSignupsByMonth(getMonthRange(firstMonth).from);

  return listMonths(firstMonth, currentMonth).map((month) => ({
    month,
    count: counts.find(({ _id }) => _id === month)?.count ?? 0,
  }));
};

export const getStatistics = async () => {
  const since = new Date(Date.now() - ACTIVE_DAYS * DAY_MS);
  const [
    total,
    admins,
    blocked,
    active,
    signups,
    transactions,
    budgets,
    goals,
    customCategories,
    defaultCategories,
  ] = await Promise.all([
    userRepository.countMatching({}),
    userRepository.countMatching({ role: 'ADMIN' }),
    userRepository.countMatching({ status: 'blocked' }),
    transactionRepository.countActiveUsers(since),
    getSignups(getMonthOfDate(new Date())),
    transactionRepository.countAll(),
    budgetRepository.countAll(),
    goalRepository.countAll(),
    categoryRepository.countCustom(),
    listDefaultCategories(),
  ]);

  return {
    users: { total, admins, blocked, active, newThisMonth: signups.at(-1).count },
    signups,
    records: { transactions, budgets, goals, customCategories },
    // Only default categories: the names of custom ones belong to their users.
    topCategories: defaultCategories
      .filter(({ transactionCount }) => transactionCount > 0)
      .sort((a, b) => b.transactionCount - a.transactionCount)
      .slice(0, TOP_CATEGORIES),
  };
};
