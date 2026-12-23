import { countMonthsLeft, getMonthlySaving } from '../../src/services/goal.service.js';
import { getNewAlert } from '../../src/services/budget.service.js';
import { formatCalendarDate, parseCalendarDate } from '../../src/utils/calendarDate.js';
import { roundMoney, toPaisa } from '../../src/utils/money.js';
import { getMonthRange, getPreviousMonth, listMonths } from '../../src/utils/month.js';

const day = parseCalendarDate;

describe('calendar dates', () => {
  test.each(['2026-02-30', '2025-02-29', '2026-13-01', '2026-1-1', '', 'today', '2026-12-23T10:00'])(
    'refuses %p',
    (text) => expect(parseCalendarDate(text)).toBeNull()
  );
  test.each(['2024-02-29', '2026-12-31', '2000-01-01'])('keeps %p unchanged', (text) =>
    expect(formatCalendarDate(parseCalendarDate(text))).toBe(text)
  );
});

describe('money', () => {
  test('removes rounding errors', () => {
    expect(roundMoney(0.1 + 0.2)).toBe(0.3);
    expect(toPaisa(1.15)).toBe(115);
    expect(toPaisa(999999999.99)).toBe(99999999999);
  });
});

describe('budget months', () => {
  test.each([
    ['2024-02', '2024-02-29'],
    ['2026-02', '2026-02-28'],
    ['2026-12', '2026-12-31'],
  ])('%s ends on %s', (month, last) => {
    const { from, to } = getMonthRange(month);
    expect(formatCalendarDate(from)).toBe(`${month}-01`);
    expect(formatCalendarDate(to)).toBe(last);
  });
  test('lists months over New Year', () => {
    expect(listMonths('2026-11', '2027-02')).toEqual(['2026-11', '2026-12', '2027-01', '2027-02']);
    expect(listMonths('2026-12', '2026-12')).toEqual(['2026-12']);
  });
  test('January follows December of the year before', () =>
    expect(getPreviousMonth('2027-01')).toBe('2026-12'));
});

describe('budget alerts', () => {
  test.each([
    ['ok', 'ok', false],
    ['ok', 'warning', true],
    ['ok', 'exceeded', true],
    ['warning', 'warning', false],
    ['warning', 'exceeded', true],
    ['exceeded', 'exceeded', false],
    ['exceeded', 'warning', false],
  ])('%s to %s: alert %p', (before, after, isAlert) =>
    expect(getNewAlert({ status: before }, { status: after }) !== null).toBe(isAlert)
  );
  test('no budget, no alert', () => expect(getNewAlert(null, null)).toBeNull());
});

describe('monthly saving for a goal', () => {
  test.each([
    ['2026-12-23', '2027-06-23', 6],
    ['2026-12-23', '2027-06-24', 7],
    ['2026-12-23', '2027-06-22', 6],
    ['2026-12-23', '2026-12-23', 1],
    ['2026-12-23', '2026-12-31', 1],
    ['2026-12-23', '2027-01-10', 1],
    ['2026-01-31', '2026-02-28', 1],
    ['2026-12-23', '2027-12-23', 12],
  ])('%s to %s is %i months', (today, target, months) =>
    expect(countMonthsLeft(day(today), day(target))).toBe(months)
  );
  test.each([
    [60000, 6, 10000],
    [100, 3, 33.34],
    [0.01, 12, 0.01],
    [0, 5, 0],
    [1200.5, 1, 1200.5],
  ])('Rs %d in %i months is Rs %d each', (remaining, months, saving) => {
    expect(getMonthlySaving(remaining, months)).toBe(saving);
    expect(saving * months).toBeGreaterThanOrEqual(remaining);
  });
});
