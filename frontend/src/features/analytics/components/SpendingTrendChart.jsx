import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatMoney } from '../../../utils/formatMoney.js';
import { EXPENSE_COLOR, gridProps, xAxisProps, yAxisProps } from '../chartStyle.js';
import ChartCard from './ChartCard.jsx';
import ChartTooltip from './ChartTooltip.jsx';

// Months before the first record would make the average too low.
const getAverage = (months) => {
  const first = months.findIndex(({ income, expense }) => income > 0 || expense > 0);
  const counted = months.slice(first);
  const total = counted.reduce((sum, { expense }) => sum + expense, 0);
  return Math.round(total / counted.length);
};

const SpendingTrendChart = ({ months }) => {
  if (months.length === 1) {
    return (
      <ChartCard title="Monthly spending">
        <p className="text-muted">Choose a period of several months to see how it changes.</p>
      </ChartCard>
    );
  }

  const average = getAverage(months);

  return (
    <ChartCard
      title="Monthly spending"
      note={`${formatMoney(average)} a month on average (dashed line)`}
    >
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={months} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid {...gridProps} />
          <XAxis {...xAxisProps} padding={{ left: 12, right: 12 }} />
          <YAxis {...yAxisProps} />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--color-muted)' }} />
          <ReferenceLine y={average} stroke="var(--color-muted)" strokeDasharray="6 4" />
          <Area
            dataKey="expense"
            name="Expenses"
            type="linear"
            stroke={EXPENSE_COLOR}
            strokeWidth={2}
            fill={EXPENSE_COLOR}
            fillOpacity={0.1}
            dot={{ r: 4, fill: EXPENSE_COLOR, fillOpacity: 1, stroke: 'var(--color-surface)', strokeWidth: 2 }}
            activeDot={{ r: 6, stroke: 'var(--color-surface)', strokeWidth: 2 }}
            isAnimationActive="auto"
            animationDuration={900}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default SpendingTrendChart;
