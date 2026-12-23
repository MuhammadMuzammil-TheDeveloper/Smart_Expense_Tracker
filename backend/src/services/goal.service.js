import * as goalRepository from '../repositories/goal.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { formatCalendarDate, getToday } from '../utils/calendarDate.js';
import { MAX_AMOUNT, roundMoney, toPaisa } from '../utils/money.js';

// The order in which goals are listed: what needs attention first, finished goals last.
const STATUSES = ['overdue', 'active', 'reached'];

const notFoundError = () => new ApiError(404, 'Goal not found');

const getStatus = ({ targetAmount, savedAmount, targetDate }, today) => {
  if (savedAmount >= targetAmount) return 'reached';
  return targetDate < today ? 'overdue' : 'active';
};

// Every started month counts, so there is always at least one:
// 23 December to 23 June is 6 months, and to 24 June it is 7.
export const countMonthsLeft = (today, targetDate) => {
  const months =
    (targetDate.getUTCFullYear() - today.getUTCFullYear()) * 12 +
    (targetDate.getUTCMonth() - today.getUTCMonth());
  const hasStartedMonth = targetDate.getUTCDate() > today.getUTCDate();
  return Math.max(1, months + (hasStartedMonth ? 1 : 0));
};

// Rounded up to the next paisa, because rounding down would miss the target.
export const getMonthlySaving = (remaining, monthsLeft) =>
  Math.ceil(toPaisa(remaining) / monthsLeft) / 100;

const toPublicGoal = (goal) => {
  const { id, title, targetAmount, savedAmount, targetDate } = goal;
  const today = getToday();
  const status = getStatus(goal, today);
  const remaining = Math.max(0, roundMoney(targetAmount - savedAmount));
  const monthsLeft = status === 'active' ? countMonthsLeft(today, targetDate) : 0;

  return {
    id,
    title,
    targetAmount,
    savedAmount,
    targetDate: formatCalendarDate(targetDate),
    remaining,
    percentSaved: Math.floor((toPaisa(savedAmount) * 100) / toPaisa(targetAmount)),
    status,
    monthsLeft,
    // 0 when the goal is reached or its date has passed
    monthlySaving: status === 'active' ? getMonthlySaving(remaining, monthsLeft) : 0,
  };
};

const ensureNotPast = (targetDate) => {
  if (targetDate < getToday()) {
    const message = 'Choose a date in the future';
    throw new ApiError(400, message, [{ field: 'targetDate', message }]);
  }
};

export const listGoals = async (userId) => {
  const goals = (await goalRepository.findByUser(userId))
    .map(toPublicGoal)
    // Goals with the same status stay sorted by date.
    .sort((a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status));

  const sumOf = (field) => roundMoney(goals.reduce((sum, goal) => sum + goal[field], 0));
  return {
    goals,
    summary: {
      targetAmount: sumOf('targetAmount'),
      savedAmount: sumOf('savedAmount'),
      remaining: sumOf('remaining'),
      monthlySaving: sumOf('monthlySaving'),
    },
  };
};

export const createGoal = async (userId, values) => {
  ensureNotPast(values.targetDate);
  return toPublicGoal(await goalRepository.createGoal({ ...values, userId }));
};

export const updateGoal = async (id, userId, changes) => {
  const current = await goalRepository.findOwnedById(id, userId);
  if (!current) throw notFoundError();

  // An overdue goal keeps its old date while something else is changed.
  if (changes.targetDate && changes.targetDate.getTime() !== current.targetDate.getTime()) {
    ensureNotPast(changes.targetDate);
  }

  const goal = await goalRepository.updateOwned(id, userId, changes);
  if (!goal) throw notFoundError();
  return toPublicGoal(goal);
};

export const addSavings = async (id, userId, { amount }) => {
  const goal = await goalRepository.addSavings(id, userId, amount, MAX_AMOUNT);
  if (goal) return toPublicGoal(goal);

  if (!(await goalRepository.findOwnedById(id, userId))) throw notFoundError();
  const message = 'The saved amount would be too large';
  throw new ApiError(400, message, [{ field: 'amount', message }]);
};

export const deleteGoal = async (id, userId) => {
  const { deletedCount } = await goalRepository.deleteOwned(id, userId);
  if (deletedCount === 0) throw notFoundError();
};
