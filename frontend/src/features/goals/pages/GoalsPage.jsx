import { Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import Message from '../../../components/Message.jsx';
import Toast from '../../../components/Toast.jsx';
import { formatMoney } from '../../../utils/formatMoney.js';
import AddSavingsDialog from '../components/AddSavingsDialog.jsx';
import DeleteGoalDialog from '../components/DeleteGoalDialog.jsx';
import GoalCard from '../components/GoalCard.jsx';
import GoalFormDialog from '../components/GoalFormDialog.jsx';
import { useGoals } from '../hooks/useGoals.js';

const GoalSummary = ({ summary: { monthlySaving, savedAmount, remaining } }) => (
  <dl className="brand-panel grid grid-cols-2 gap-x-6 gap-y-4 rounded-2xl p-5 sm:grid-cols-[1.4fr_1fr_1fr] sm:items-end sm:p-7">
    <div className="col-span-2 sm:col-span-1">
      <dt className="text-white/80">To save each month</dt>
      <dd className="mt-0.5 text-3xl font-extrabold tracking-tight wrap-anywhere sm:text-4xl">
        {formatMoney(monthlySaving)}
      </dd>
    </div>
    <div>
      <dt className="text-white/80">Saved</dt>
      <dd className="mt-0.5 text-lg font-bold wrap-anywhere sm:text-xl">
        {formatMoney(savedAmount)}
      </dd>
    </div>
    <div>
      <dt className="text-white/80">Left to save</dt>
      <dd className="mt-0.5 text-lg font-bold wrap-anywhere sm:text-xl">
        {formatMoney(remaining)}
      </dd>
    </div>
  </dl>
);

const GoalsPage = () => {
  const { data, error, reload } = useGoals();
  const [toast, setToast] = useState('');
  // null, { action: 'add' }, or { action: 'edit' | 'delete' | 'save', goal }
  const [dialog, setDialog] = useState(null);

  const dismissToast = useCallback(() => setToast(''), []);
  const closeDialog = () => setDialog(null);
  const finishDialog = (message) => {
    closeDialog();
    setToast(message);
    reload();
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-4xl font-extrabold tracking-tight">Savings goals</h1>
        <button type="button" onClick={() => setDialog({ action: 'add' })} className="button-primary">
          <Plus aria-hidden="true" className="size-5" />
          Add goal
        </button>
      </div>

      {error && (
        <div className="mt-8 grid justify-items-start gap-4">
          <Message tone="error">Goals could not be loaded. {error}</Message>
          <button type="button" onClick={reload} className="button-secondary">
            Try again
          </button>
        </div>
      )}
      {!data && !error && (
        <div role="status" className="mt-8">
          <span className="sr-only">Loading goals</span>
          <div
            aria-hidden="true"
            className="h-32 rounded-2xl bg-line/50 motion-safe:animate-pulse"
          />
        </div>
      )}

      {data?.goals.length === 0 && (
        <div className="mt-8 rounded-2xl border-2 border-dashed border-line px-5 py-8 sm:px-8">
          <p className="text-lg font-bold">No savings goals yet</p>
          <p className="mt-1 max-w-prose text-muted">
            Set an amount and a date, such as Rs 120,000 for a laptop by next June. You see how much
            to save each month.
          </p>
        </div>
      )}

      {data?.goals.length > 0 && (
        <>
          <div className="mt-8">
            <GoalSummary summary={data.summary} />
          </div>
          <ul className="mt-5 grid gap-5 xl:grid-cols-2">
            {data.goals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onAddSavings={() => setDialog({ action: 'save', goal })}
                onEdit={() => setDialog({ action: 'edit', goal })}
                onDelete={() => setDialog({ action: 'delete', goal })}
              />
            ))}
          </ul>
        </>
      )}

      <Toast message={toast} onDismiss={dismissToast} />

      {(dialog?.action === 'add' || dialog?.action === 'edit') && (
        <GoalFormDialog goal={dialog.goal} onClose={closeDialog} onSaved={finishDialog} />
      )}
      {dialog?.action === 'save' && (
        <AddSavingsDialog goal={dialog.goal} onClose={closeDialog} onSaved={finishDialog} />
      )}
      {dialog?.action === 'delete' && (
        <DeleteGoalDialog goal={dialog.goal} onClose={closeDialog} onDeleted={finishDialog} />
      )}
    </>
  );
};

export default GoalsPage;
