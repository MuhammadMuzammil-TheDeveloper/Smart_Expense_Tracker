import { Pie, PieChart, ResponsiveContainer } from 'recharts';
import { formatMoney } from '../../../utils/formatMoney.js';
import ChartCard from './ChartCard.jsx';

const COLORS = [1, 2, 3, 4].map((step) => `var(--color-slice-${step})`);
const OTHER_COLOR = 'var(--color-slice-other)';

// More slices than this could not be told apart, so the small ones are added up.
const getSlices = (categories) => {
  const hasRest = categories.length > COLORS.length + 1;
  const shown = hasRest ? categories.slice(0, COLORS.length) : categories;
  const slices = shown.map(({ id, name, amount, percent }, index) => ({
    id,
    name,
    amount,
    percent,
    fill: COLORS[index] ?? OTHER_COLOR,
  }));
  if (!hasRest) return slices;

  const rest = categories.slice(COLORS.length);
  const sumOf = (field) => rest.reduce((sum, category) => sum + category[field], 0);
  return [
    ...slices,
    {
      id: 'rest',
      name: `${rest.length} more categories`,
      amount: sumOf('amount'),
      percent: Math.round(sumOf('percent') * 10) / 10,
      fill: OTHER_COLOR,
    },
  ];
};

const CategoryShareChart = ({ categories, total }) => {
  const slices = getSlices(categories);

  return (
    <ChartCard title="Spending by category">
      <div className="grid items-center gap-6 sm:max-xl:grid-cols-[13rem_1fr]">
        {/* The list beside it says the same in words. */}
        <div aria-hidden="true" className="relative mx-auto size-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer={false}>
              <Pie
                data={slices}
                dataKey="amount"
                innerRadius="70%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                stroke="var(--color-surface)"
                strokeWidth={slices.length > 1 ? 2 : 0}
                // Hidden from screen readers, so the keyboard must not stop here either.
                rootTabIndex={-1}
                isAnimationActive="auto"
                animationDuration={700}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <p className="text-sm text-muted">Expenses</p>
            <p className="max-w-32 text-lg font-bold wrap-anywhere">{formatMoney(total)}</p>
          </div>
        </div>
        <ul className="grid gap-2.5">
          {slices.map(({ id, name, percent, fill }) => (
            <li key={id} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="size-3 shrink-0 rounded-sm"
                style={{ background: fill }}
              />
              <span className="min-w-0 flex-1 wrap-anywhere">{name}</span>
              <strong>{percent}%</strong>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
};

export default CategoryShareChart;
