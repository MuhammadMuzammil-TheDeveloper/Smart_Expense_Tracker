import { Pencil, Trash2 } from 'lucide-react';
import BudgetMeter from '../../../components/BudgetMeter.jsx';
import { formatMoney } from '../../../utils/formatMoney.js';
import CategoryTile from '../../categories/components/CategoryTile.jsx';

// Edit and delete buttons appear only when both handlers are passed.
const BudgetCard = ({ budget, index, onEdit, onDelete }) => {
  const { category, spent, limitAmount } = budget;
  const name = category?.name ?? 'Deleted category';

  return (
    <li className="card enter" style={{ '--i': index }}>
      <div className="mb-5 flex items-center gap-3.5">
        <CategoryTile icon={category?.icon} />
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
