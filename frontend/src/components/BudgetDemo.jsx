import { Plus, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatMoney } from '../utils/formatMoney.js';
import AnimatedNumber from './AnimatedNumber.jsx';
import BudgetMeter from './BudgetMeter.jsx';
import Scene3D from './Scene3D.jsx';

// Example amounts for the home page. Nothing here is stored or sent to the API.
const MONTHLY_LIMIT = 30000;
const STARTING_AMOUNT = 12600;

const sampleExpenses = [
  { name: 'Lunch', amount: 650 },
  { name: 'Books', amount: 2800 },
  { name: 'Internet', amount: 2500 },
  { name: 'Dinner out', amount: 3400 },
  { name: 'New shoes', amount: 5900 },
];

const getStatus = (percent) => {
  if (percent >= 100) return 'exceeded';
  return percent >= 80 ? 'warning' : 'ok';
};

// The product in one picture: the jar is a month's budget, and every expense drops coins into it.
const BudgetDemo = () => {
  const [spent, setSpent] = useState(STARTING_AMOUNT);
  const percent = Math.floor((spent / MONTHLY_LIMIT) * 100);
  const jars = useMemo(() => [{ percent, status: getStatus(percent) }], [percent]);

  return (
    <section
      aria-labelledby="demo-heading"
      className="brand-panel relative overflow-hidden rounded-[2.5rem] px-5 pt-6 pb-6 shadow-card sm:px-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="demo-heading" className="font-sans text-white/90">
            Spent this month
          </h2>
          <p className="mt-1 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
            <AnimatedNumber value={spent} />
          </p>
          <p className="mt-1 text-white/90">of a {formatMoney(MONTHLY_LIMIT)} budget</p>
        </div>
        <button
          type="button"
          onClick={() => setSpent(STARTING_AMOUNT)}
          aria-label="Start the example over"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl transition duration-300 hover:bg-white/15 active:-rotate-180"
        >
          <RotateCcw aria-hidden="true" className="size-5" />
        </button>
      </div>

      <Scene3D name="jars" data={jars} className="h-72 sm:h-88" />

      <div className="rounded-3xl bg-surface p-5 text-ink sm:p-6">
        <BudgetMeter label="Monthly budget" spent={spent} limit={MONTHLY_LIMIT} announce />
        <p className="mt-5 font-bold">Spend something and watch the jar</p>
        <ul className="mt-3 flex flex-wrap gap-2.5">
          {sampleExpenses.map(({ name, amount }) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => setSpent((current) => current + amount)}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-tint px-4 font-bold shadow-[0_4px_0_var(--color-line)] transition duration-150 ease-settle hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--color-line)] active:translate-y-1 active:shadow-none"
              >
                <Plus aria-hidden="true" className="size-4" />
                {name}
                <span className="font-normal">{formatMoney(amount)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">Example amounts. Nothing is saved.</p>
      </div>
    </section>
  );
};

export default BudgetDemo;
