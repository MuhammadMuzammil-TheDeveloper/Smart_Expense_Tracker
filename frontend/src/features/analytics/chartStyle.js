// Settings shared by the Recharts charts. The colours are defined in index.css.
export const INCOME_COLOR = 'var(--color-income)';
export const EXPENSE_COLOR = 'var(--color-expense)';

const compactFormatter = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const tick = { fill: 'var(--color-muted)', fontSize: 13 };

export const gridProps = { vertical: false, stroke: 'var(--color-line)' };

export const xAxisProps = {
  dataKey: 'label',
  tick,
  tickLine: false,
  axisLine: { stroke: 'var(--color-line)' },
  interval: 'preserveStartEnd',
  minTickGap: 12,
};

export const yAxisProps = {
  tick,
  tickLine: false,
  axisLine: false,
  width: 48,
  // 15000 -> "15K"
  tickFormatter: (value) => compactFormatter.format(value),
};
