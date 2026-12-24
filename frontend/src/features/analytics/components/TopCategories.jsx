import { useState } from 'react';
import { Link } from 'react-router';
import { getLastDayOfMonth } from '../../../utils/dates.js';
import { formatMoney } from '../../../utils/formatMoney.js';
import CategoryIcon from '../../categories/components/CategoryIcon.jsx';
import ChartCard from './ChartCard.jsx';

const TOP = 5;

// Ranked bars. Each category leads to its transactions in the same period.
const TopCategories = ({ categories, from, to }) => {
  const [showAll, setShowAll] = useState(false);
  const largest = categories[0].amount;
  const shown = showAll ? categories : categories.slice(0, TOP);

  const getLink = (categoryId) =>
    `/transactions?${new URLSearchParams({
      type: 'expense',
      categoryId,
      from: `${from}-01`,
      to: getLastDayOfMonth(to),
    })}`;

  return (
    <ChartCard title="Top spending categories">
      <ol className="grid gap-4">
        {shown.map(({ id, name, icon, amount, count }, index) => (
          <li key={id}>
            <div className="flex items-baseline justify-between gap-4">
              <Link to={getLink(id)} viewTransition className="flex min-w-0 items-center gap-2 font-bold underline-offset-4 hover:underline">
                <CategoryIcon name={icon} className="size-4.5 shrink-0" />
                <span className="wrap-anywhere">{name}</span>
              </Link>
              <p className="shrink-0 font-bold">{formatMoney(amount)}</p>
            </div>
            <div
              aria-hidden="true"
              className="grow-x mt-2 h-3 rounded-r-sm bg-expense"
              style={{ width: `${Math.max(1, (amount / largest) * 100)}%`, '--i': index }}
            />
            <p className="mt-1 text-sm text-muted">
              {count === 1 ? '1 transaction' : `${count} transactions`}
            </p>
          </li>
        ))}
      </ol>
      {categories.length > TOP && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="text-link mt-5 cursor-pointer"
        >
          {showAll ? `Show only the top ${TOP}` : `Show all ${categories.length} categories`}
        </button>
      )}
    </ChartCard>
  );
};

export default TopCategories;
