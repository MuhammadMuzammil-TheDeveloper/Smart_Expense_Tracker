import { useId } from 'react';
import { formatMoney } from '../../../utils/formatMoney.js';
import CategoryIcon from '../../categories/components/CategoryIcon.jsx';

const ReportCategories = ({ title, emptyText, categories }) => {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="min-w-0 rounded-2xl bg-surface p-5 sm:p-7">
      <h2 id={titleId} className="text-xl font-bold">
        {title}
      </h2>
      {categories.length === 0 ? (
        <p className="mt-3 text-muted">{emptyText}</p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {categories.map(({ id, name, icon, amount, percent }) => (
            <li key={id} className="flex items-center gap-3 py-3">
              <CategoryIcon name={icon} className="size-4.5 shrink-0" />
              <span className="min-w-0 flex-1 wrap-anywhere">{name}</span>
              <strong className="shrink-0">{formatMoney(amount)}</strong>
              <span className="w-14 shrink-0 text-right text-muted">{percent}%</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default ReportCategories;
