import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import Scene3D from '../../../components/Scene3D.jsx';
import { getLastDayOfMonth } from '../../../utils/dates.js';
import { formatMoney } from '../../../utils/formatMoney.js';
import CategoryIcon from '../../categories/components/CategoryIcon.jsx';

const SHOWN = 6;
const SHOWN_ON_PHONE = 4;
const PHONE_WIDTH = 640;
// Gold for the categories, silver for the rest. The icon and name below tell them apart.
const GOLD = '#e3b762';
const SILVER = '#b4bac6';

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

const LABEL =
  'grid min-w-11 justify-items-center gap-0.5 rounded-xl py-1 sm:px-1.5 text-center text-sm leading-tight';

// The spending of a period as stacks of 3D coins, one per category. The names lead to the
// transactions behind them. The highest stack is the category with the most spending.
const CategoryStacks = ({ categories, from, to, className = 'h-64 sm:h-96' }) => {
  const [count] = useState(() => (window.innerWidth < PHONE_WIDTH ? SHOWN_ON_PHONE : SHOWN));
  const shown = categories.slice(0, count);
  const rest = categories.slice(count);
  const restAmount = rest.reduce((sum, { amount }) => sum + amount, 0);

  const data = useMemo(() => {
    const stacks = categories.slice(0, count).map(({ amount }) => ({ value: amount, color: GOLD }));
    const others = categories.slice(count).reduce((sum, { amount }) => sum + amount, 0);
    return others > 0 ? [...stacks, { value: others, color: SILVER }] : stacks;
  }, [categories, count]);

  const getLink = (categoryId) =>
    `/transactions?${new URLSearchParams({
      type: 'expense',
      categoryId,
      from: `${from}-01`,
      to: getLastDayOfMonth(to),
    })}`;

  return (
    <div className="pb-10 sm:pb-8">
      <Scene3D name="stacks" data={data} className={className}>
        {shown.map(({ id, name, icon, amount }) => (
          <li key={id}>
            <Link to={getLink(id)} viewTransition className={`${LABEL} hover:bg-white/20`}>
              <CategoryIcon name={icon} className="size-5" />
              <span className="sr-only max-w-28 truncate sm:not-sr-only">{name}</span>
              <span className="sr-only">{formatMoney(amount)}</span>
              <strong aria-hidden="true">{compact.format(amount)}</strong>
            </Link>
          </li>
        ))}
        {rest.length > 0 && (
          <li>
            <p className={LABEL}>
              <span>{rest.length} more</span>
              <span className="sr-only">{formatMoney(restAmount)}</span>
              <strong aria-hidden="true">{compact.format(restAmount)}</strong>
            </p>
          </li>
        )}
      </Scene3D>
    </div>
  );
};

export default CategoryStacks;
