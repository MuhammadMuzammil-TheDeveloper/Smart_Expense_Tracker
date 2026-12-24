import { toAlertToast } from '../src/features/budgets/budgetAlert.js';
import { addMonths, formatMonth, getLastDayOfMonth } from '../src/utils/dates.js';
import { formatMoney } from '../src/utils/formatMoney.js';

test.each([
  [12500, 'Rs\u00a012,500'],
  [650.5, 'Rs\u00a0650.50'],
  [0, 'Rs\u00a00'],
  [-40, '−Rs\u00a040'],
])('formats %s as money', (amount, text) => expect(formatMoney(amount)).toBe(text));

test('moves between months across a new year', () => {
  expect(addMonths('2026-12', 1)).toBe('2027-01');
  expect(addMonths('2026-01', -1)).toBe('2025-12');
  expect(formatMonth('2026-12')).toBe('December 2026');
});

test('knows the last day of February', () => {
  expect(getLastDayOfMonth('2026-02')).toBe('2026-02-28');
  expect(getLastDayOfMonth('2028-02')).toBe('2028-02-29');
});

test('a budget alert names the category, the month and the amount', () => {
  const alert = { category: { name: 'Food' }, month: '2026-12', percentUsed: 84 };
  const warning = toAlertToast({ ...alert, status: 'warning', remaining: 160 });
  expect(warning.tone).toBe('warning');
  expect(warning.text).toContain('84% of your Food budget for December 2026');
  const exceeded = toAlertToast({ ...alert, status: 'exceeded', remaining: -50 });
  expect(exceeded.tone).toBe('exceeded');
  expect(exceeded.text).toContain('exceeded by Rs\u00a050');
});
