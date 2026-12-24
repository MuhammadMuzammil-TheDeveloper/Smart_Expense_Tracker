import { Pencil, Trash2 } from 'lucide-react';
import BudgetMeter from '../../../components/BudgetMeter.jsx';
import { formatMoney } from '../../../utils/formatMoney.js';
import CategoryIcon from '../../categories/components/CategoryIcon.jsx';

// Edit and delete buttons appear only when both handlers are passed.
const BudgetCard = ({ budget, onEdit, onDelete }) => {
  const { category, spent, limitAmount } = budget;
  const name = category?.name ?? 'Deleted category';

  return (
    <li className="rounded-2xl bg-surface p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-tint">
          <CategoryIcon name={category?.icon} className="size-5.5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold wrap-anywhere">{name}</h3>
          <p className="wrap-anywhere text-muted">
            {formatMoney(spent)} of {formatMoney(limitAmount)}
          </p>
        </div>
        {onEdit && onDelete && (
          <div className="flex text-muted">
            <button
              type="button"
              onClick={() => onEdit(budget)}
              aria-label={`Edit ${name} budget`}
              className="icon-button hover:text-ink"
            >
              <Pencil aria-hidden="true" className="size-4.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(budget)}
              aria-label={`Delete ${name} budget`}
              className="icon-button hover:text-ink"
            >
              <Trash2 aria-hidden="true" className="size-4.5" />
            </button>
          </div>
        )}
      </div>
      <BudgetMeter label={`${name} budget`} spent={spent} limit={limitAmount} />
    </li>
  );
};

export default BudgetCard;
