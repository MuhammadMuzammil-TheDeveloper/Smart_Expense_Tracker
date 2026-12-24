import { Link } from 'react-router';
import { formatMonth, formatShortMonth } from '../../../utils/dates.js';
import { formatMoney } from '../../../utils/formatMoney.js';

// A small comparison of the last months for the overview. Drawn without the chart library,
// so the overview does not have to load it.
const SpendingColumns = ({ months }) => {
  const largest = Math.max(...months.map(({ expense }) => expense), 1);
  const current = months.at(-1);
  const previous = months.at(-2);
  const difference = current.expense - previous.expense;

  return (
    <section aria-labelledby="columns-heading" className="card flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="columns-heading" className="text-xl font-bold">
          Spending by month
        </h2>
        <Link to="/analytics" viewTransition className="text-link">
          See analytics
        </Link>
      </div>
      <p className="mt-1 text-muted">
        {difference === 0 && `The same as in ${formatMonth(previous.month)}`}
        {difference > 0 && `${formatMoney(difference)} more than all of last month`}
        {difference < 0 && `${formatMoney(-difference)} less than last month so far`}
      </p>
      <ol className="mt-6 grid min-h-44 flex-1 auto-cols-fr grid-flow-col gap-2 sm:gap-3">
        {months.map(({ month, expense }, index) => (
          <li key={month} className="group flex flex-col items-center gap-2">
            <span className="sr-only">
              {formatMonth(month)}: {formatMoney(expense)}
            </span>
            <span aria-hidden="true" className="relative flex w-full flex-1 items-end justify-center">
              <span
                className={`grow-y w-full max-w-12 rounded-t-lg transition-colors ${
                  month === current.month ? 'bg-expense' : 'bg-expense/35 group-hover:bg-expense/60'
                }`}
                style={{ height: `${Math.max(1.5, (expense / largest) * 100)}%`, '--i': index }}
              />
            </span>
            <span
              aria-hidden="true"
              className={`text-sm ${month === current.month ? 'font-bold' : 'text-muted'}`}
            >
              {formatShortMonth(month)}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default SpendingColumns;
