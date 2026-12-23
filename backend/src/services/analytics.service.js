import * as categoryRepository from '../repositories/category.repository.js';
import * as transactionRepository from '../repositories/transaction.repository.js';
import { roundMoney } from '../utils/money.js';
import { getMonthRange, listMonths } from '../utils/month.js';

const sumOf = (rows, field) => roundMoney(rows.reduce((sum, row) => sum + row[field], 0));

// One entry per month, also for months without transactions, so charts have no gaps.
const buildMonths = (months, sums) =>
  months.map((month) => {
    const totalOf = (type) =>
      roundMoney(sums.find(({ _id }) => _id.month === month && _id.type === type)?.total ?? 0);
    const income = totalOf('income');
    const expense = totalOf('expense');
    return { month, income, expense, balance: roundMoney(income - expense) };
  });

// The sums per category, largest first. "percent" is the share of the given total.
export const rankCategories = (sums, categories, totalAmount) =>
  sums
    .map(({ _id, total, count }) => {
      const category = categories.find(({ id }) => id === String(_id));
      const amount = roundMoney(total);
      return {
        id: String(_id),
        name: category?.name ?? 'Deleted category',
        icon: category?.icon ?? 'tag',
        amount,
        count,
        percent: Math.round((amount / totalAmount) * 1000) / 10,
      };
    })
    .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));

// from, to: "YYYY-MM", both months included
export const getAnalytics = async (userId, { from, to }) => {
  const range = { from: getMonthRange(from).from, to: getMonthRange(to).to };
  const [monthSums, categorySums, categories] = await Promise.all([
    transactionRepository.sumByMonth(userId, range),
    transactionRepository.sumExpensesByCategory(userId, range),
    categoryRepository.findVisible(userId, { type: 'expense' }),
  ]);

  const months = buildMonths(listMonths(from, to), monthSums);
  const income = sumOf(months, 'income');
  const expense = sumOf(months, 'expense');

  return {
    from,
    to,
    summary: { income, expense, balance: roundMoney(income - expense) },
    months,
    categories: rankCategories(categorySums, categories, expense),
  };
};
