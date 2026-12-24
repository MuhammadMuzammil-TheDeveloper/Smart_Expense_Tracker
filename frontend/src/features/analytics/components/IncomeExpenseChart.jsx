import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EXPENSE_COLOR, gridProps, INCOME_COLOR, xAxisProps, yAxisProps } from '../chartStyle.js';
import ChartCard from './ChartCard.jsx';
import ChartTooltip from './ChartTooltip.jsx';
import MonthTable from './MonthTable.jsx';

const series = [
  { key: 'income', name: 'Income', color: INCOME_COLOR },
  { key: 'expense', name: 'Expenses', color: EXPENSE_COLOR },
];

const IncomeExpenseChart = ({ months }) => (
  <ChartCard title="Income and expenses">
    <ul className="mb-4 flex gap-5">
      {series.map(({ key, name, color }) => (
        <li key={key} className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3 rounded-sm" style={{ background: color }} />
          {name}
        </li>
      ))}
    </ul>
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={months} barGap={2} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
        <CartesianGrid {...gridProps} />
        <XAxis {...xAxisProps} />
        <YAxis {...yAxisProps} />
        <Tooltip
          content={<ChartTooltip />}
          cursor={{ fill: 'var(--color-line)', fillOpacity: 0.4 }}
        />
        {series.map(({ key, name, color }) => (
          <Bar
            key={key}
            dataKey={key}
            name={name}
            fill={color}
            maxBarSize={24}
            radius={[4, 4, 0, 0]}
            isAnimationActive="auto"
            animationDuration={700}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
    <MonthTable months={months} />
  </ChartCard>
);

export default IncomeExpenseChart;
