import * as categoryRepository from '../repositories/category.repository.js';
import * as transactionRepository from '../repositories/transaction.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { formatCalendarDate } from '../utils/calendarDate.js';
import { roundMoney } from '../utils/money.js';
import { getMonthOfDate, getMonthRange } from '../utils/month.js';
import { rankCategories } from './analytics.service.js';
import { listBudgets } from './budget.service.js';
import { createReportCsv } from './reportCsv.service.js';
import { createReportPdf } from './reportPdf.service.js';

// A file with more rows would take too long to create and to read.
const MAX_ROWS = 5000;

// "2026-12" when the range is exactly one whole month, otherwise null
const getWholeMonth = ({ from, to }) => {
  const month = getMonthOfDate(from);
  const whole = getMonthRange(month);
  return +whole.from === +from && +whole.to === +to ? month : null;
};

// The summary of a report. The page shows it before the download, and the PDF starts with it.
// range: { from, to } as dates, both days included
export const getReport = async (userId, range) => {
  // Budgets belong to a month, so only a report of a whole month can include them.
  const month = getWholeMonth(range);

  const [sums, incomeSums, expenseSums, categories, budgets] = await Promise.all([
    transactionRepository.sumByType(userId, range),
    transactionRepository.sumByCategory(userId, { ...range, type: 'income' }),
    transactionRepository.sumByCategory(userId, { ...range, type: 'expense' }),
    categoryRepository.findVisible(userId),
    month ? listBudgets(userId, month) : { budgets: [] },
  ]);

  const totalOf = (type) => roundMoney(sums.find(({ _id }) => _id === type)?.total ?? 0);
  const income = totalOf('income');
  const expense = totalOf('expense');
  const from = formatCalendarDate(range.from);
  const to = formatCalendarDate(range.to);

  return {
    from,
    to,
    month,
    // Without the extension
    fileName: `expense-report-${month ?? `${from}-to-${to}`}`,
    summary: { income, expense, balance: roundMoney(income - expense) },
    transactionCount: sums.reduce((total, { count }) => total + count, 0),
    incomeCategories: rankCategories(incomeSums, categories, income),
    expenseCategories: rankCategories(expenseSums, categories, expense),
    budgets: budgets.budgets,
  };
};

const formats = {
  pdf: { contentType: 'application/pdf', create: createReportPdf },
  csv: { contentType: 'text/csv; charset=utf-8', create: createReportCsv },
};

// format: "pdf" or "csv"
export const createReportFile = async (user, range, format) => {
  const report = await getReport(user.id, range);
  if (report.transactionCount > MAX_ROWS) {
    throw new ApiError(400, 'This period has too many transactions. Choose a shorter one.');
  }

  const found = await transactionRepository.findAll(user.id, range);
  const transactions = found.map(({ date, type, categoryId, amount, paymentMethod, note }) => ({
    date: formatCalendarDate(date),
    type,
    category: categoryId?.name ?? 'Deleted category',
    amount,
    paymentMethod,
    note,
  }));

  const { contentType, create } = formats[format];
  return {
    fileName: `${report.fileName}.${format}`,
    contentType,
    content: await create({ report, transactions, userName: user.name }),
  };
};
