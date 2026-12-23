import { addMonths, getCurrentMonth } from '../../utils/dates.js';

// The choices of the period filter. Every range includes both of its months.
const lastMonths = (count) => () => ({
  from: addMonths(getCurrentMonth(), 1 - count),
  to: getCurrentMonth(),
});

export const periods = [
  { value: 'this-month', label: 'This month', getRange: lastMonths(1) },
  {
    value: 'last-month',
    label: 'Last month',
    getRange: () => {
      const month = addMonths(getCurrentMonth(), -1);
      return { from: month, to: month };
    },
  },
  { value: '3-months', label: 'Last 3 months', getRange: lastMonths(3) },
  { value: '6-months', label: 'Last 6 months', getRange: lastMonths(6) },
  { value: '12-months', label: 'Last 12 months', getRange: lastMonths(12) },
  {
    value: 'this-year',
    label: 'This year',
    getRange: () => ({ from: `${getCurrentMonth().slice(0, 4)}-01`, to: getCurrentMonth() }),
  },
];

export const DEFAULT_PERIOD = '6-months';

export const findPeriod = (value) =>
  periods.find((period) => period.value === value) ??
  periods.find((period) => period.value === DEFAULT_PERIOD);
