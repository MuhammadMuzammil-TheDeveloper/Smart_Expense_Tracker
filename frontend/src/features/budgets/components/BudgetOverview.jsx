import { Link } from 'react-router';
import { formatMoney } from '../../../utils/formatMoney.js';
import BudgetMeter from '../../../components/BudgetMeter.jsx';

const SHOWN = 3;

// This month's budgets for the overview and analytics pages. The API sorts the most used ones first.
const BudgetOverview = ({ title = 'Budgets', budgets }) => {
  const alertCount = budgets.filter(({ status }) => status !== 'ok').length;

  return (
    <section aria-labelledby="budgets-heading" className="card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="budgets-heading" className="text-xl font-bold">
          {title}
        </h2>
        <Link to="/budgets" viewTransition className="text-link">
          {budgets.length > 0 ? 'See all' : 'Add a budget'}
        </Link>
      </div>

      {budgets.length === 0 ? (
        <p className="mt-4 text-muted">
          No budgets for this month. With one, you get an alert at 80% and at 100% of your limit.
        </p>
      ) : (
        <>
          <p className="mt-1 text-muted">
            {alertCount === 0 && 'All within their limits'}
            {alertCount === 1 && '1 budget needs your attention'}
            {alertCount > 1 && `${alertCount} budgets need your attention`}
          </p>
          <ul className="mt-5 grid gap-6">
            {budgets.slice(0, SHOWN).map(({ id, category, spent, limitAmount }) => (
              <li key={id}>
                <div className="mb-3 flex flex-wrap justify-between gap-x-4">
                  <h3 className="font-bold wrap-anywhere">{category?.name ?? 'Deleted category'}</h3>
                  <p className="text-muted">
                    {formatMoney(spent)} of {formatMoney(limitAmount)}
                  </p>
                </div>
                <BudgetMeter label={`${category?.name ?? 'Deleted category'} budget`} spent={spent} limit={limitAmount} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};

export default BudgetOverview;
