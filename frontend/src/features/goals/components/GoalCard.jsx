import { Pencil, Plus, Trash2 } from 'lucide-react';
import { formatFullDate } from '../../../utils/dates.js';
import GoalProgress from './GoalProgress.jsx';

const GoalCard = ({ goal, index, onAddSavings, onEdit, onDelete }) => (
  <li className="card enter flex flex-col" style={{ '--i': index }}>
    <div className="mb-5 flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <h2 className="text-xl font-bold wrap-anywhere">{goal.title}</h2>
        <p className="text-muted">Target date: {formatFullDate(goal.targetDate)}</p>
      </div>
      <div className="flex text-muted">
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${goal.title}`}
          className="icon-button hover:text-ink"
        >
          <Pencil aria-hidden="true" className="size-4.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${goal.title}`}
          className="icon-button hover:text-ink"
        >
          <Trash2 aria-hidden="true" className="size-4.5" />
        </button>
      </div>
    </div>
    <GoalProgress goal={goal} />
    {goal.status !== 'reached' && (
      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={onAddSavings}
          aria-label={`Add savings to ${goal.title}`}
          className="button-secondary"
        >
          <Plus aria-hidden="true" className="size-5" />
          Add savings
        </button>
      </div>
    )}
  </li>
);

export default GoalCard;
