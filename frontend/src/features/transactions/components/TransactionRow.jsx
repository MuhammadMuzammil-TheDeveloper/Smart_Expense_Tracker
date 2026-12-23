import { Pencil, Trash2 } from 'lucide-react';
import { formatDay } from '../../../utils/dates.js';
import { formatMoney } from '../../../utils/formatMoney.js';
import CategoryIcon from '../../categories/components/CategoryIcon.jsx';
import { getPaymentMethodLabel } from '../paymentMethods.js';

// Edit and delete buttons appear only when both handlers are passed.
const TransactionRow = ({ transaction, showDate = false, onEdit, onDelete }) => {
  const { type, amount, date, note, paymentMethod, category } = transaction;
  const name = category?.name ?? 'Deleted category';
  const isIncome = type === 'income';
  const spokenName = `${name}, ${formatMoney(amount)}, ${formatDay(date)}`;

  return (
    <li className="flex flex-wrap items-center gap-x-3.5 py-3 sm:flex-nowrap">
      <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-tint">
        <CategoryIcon name={category?.icon} className="size-5.5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold wrap-anywhere">{name}</p>
        <p className="text-sm wrap-anywhere text-muted">
          {[showDate && formatDay(date), getPaymentMethodLabel(paymentMethod), note]
            .filter(Boolean)
            .join(', ')}
        </p>
      </div>
      <p className="font-bold whitespace-nowrap">
        <span className="sr-only">{isIncome ? 'Income' : 'Expense'} </span>
        {isIncome ? '+' : '−'}
        {formatMoney(amount)}
      </p>
      {onEdit && onDelete && (
        <div className="flex w-full justify-end text-muted sm:w-auto">
          <button
            type="button"
            onClick={() => onEdit(transaction)}
            aria-label={`Edit ${spokenName}`}
            className="icon-button hover:text-ink"
          >
            <Pencil aria-hidden="true" className="size-4.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(transaction)}
            aria-label={`Delete ${spokenName}`}
            className="icon-button hover:text-ink"
          >
            <Trash2 aria-hidden="true" className="size-4.5" />
          </button>
        </div>
      )}
    </li>
  );
};

export default TransactionRow;
