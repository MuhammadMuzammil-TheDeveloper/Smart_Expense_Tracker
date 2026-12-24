import { Plus, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { formatMoney } from '../utils/formatMoney.js';
import AnimatedNumber from './AnimatedNumber.jsx';
import BudgetMeter from './BudgetMeter.jsx';

// Example amounts for the home page. Nothing here is stored or sent to the API.
const MONTHLY_LIMIT = 30000;

const startingTotals = { Food: 8400, Bills: 6200, Transport: 3000, Education: 0 };

const sampleExpenses = [
  { name: 'Lunch', category: 'Food', amount: 650 },
  { name: 'Books', category: 'Education', amount: 2800 },
  { name: 'Internet', category: 'Bills', amount: 2500 },
  { name: 'Dinner out', category: 'Food', amount: 3400 },
  { name: 'Train ticket', category: 'Transport', amount: 1900 },
];

const BudgetDemo = () => {
  const [totals, setTotals] = useState(startingTotals);

  const spent = Object.values(totals).reduce((sum, amount) => sum + amount, 0);
  const largest = Math.max(...Object.values(totals));

  const addExpense = ({ category, amount }) =>
    setTotals((current) => ({ ...current, [category]: current[category] + amount }));

  return (
    <section
      aria-labelledby="demo-heading"
      className="rounded-3xl bg-surface p-5 shadow-[0_30px_70px_-28px_rgb(6_40_38/0.45)] sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="demo-heading" className="text-muted">
            Spent this month
          </h2>
          <p className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">
            <AnimatedNumber value={spent} />
          </p>
          <p className="mt-1 text-muted">of a {formatMoney(MONTHLY_LIMIT)} budget</p>
        </div>
        <button
          type="button"
          onClick={() => setTotals(startingTotals)}
          aria-label="Start the example over"
          className="icon-button"
        >
          <RotateCcw aria-hidden="true" className="size-5" />
        </button>
      </div>

      <div className="mt-6">
        <BudgetMeter label="Monthly budget" spent={spent} limit={MONTHLY_LIMIT} announce />
      </div>

      <dl className="mt-6 grid gap-2.5">
        {Object.entries(totals).map(([category, amount]) => (
          <div key={category} className="grid grid-cols-[5.5rem_1fr_5.5rem] items-center gap-3">
            <dt>{category}</dt>
            <dd className="text-right">{formatMoney(amount)}</dd>
            <dd aria-hidden="true" className="col-start-2 row-start-1">
              <div
                className="grow-x h-3 rounded-r-sm bg-primary motion-safe:transition-[width] motion-safe:duration-500"
                style={{ width: `${(amount / largest) * 100}%` }}
              />
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-7 border-t border-line pt-5">
        <p className="font-bold">Add an expense and watch the budget</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {sampleExpenses.map((expense) => (
            <li key={expense.name}>
              <button
                type="button"
                onClick={() => addExpense(expense)}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-tint px-4 transition duration-200 ease-settle hover:-translate-y-0.5 hover:bg-line active:translate-y-0 active:scale-95"
              >
                <Plus aria-hidden="true" className="size-4" />
                {expense.name}
                <span className="text-muted">{formatMoney(expense.amount)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">Example amounts. Nothing is saved.</p>
      </div>
    </section>
  );
};

export default BudgetDemo;
