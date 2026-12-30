import { Plus, Target } from 'lucide-react';
import { useCallback, useState } from 'react';
import Confetti from '../../../components/Confetti.jsx';
import EmptyState from '../../../components/EmptyState.jsx';
import JarShelf from '../../../components/JarShelf.jsx';
import Message from '../../../components/Message.jsx';
import Skeleton from '../../../components/Skeleton.jsx';
import SummaryPanel from '../../../components/SummaryPanel.jsx';
import Toast from '../../../components/Toast.jsx';
import AddSavingsDialog from '../components/AddSavingsDialog.jsx';
import DeleteGoalDialog from '../components/DeleteGoalDialog.jsx';
import GoalCard from '../components/GoalCard.jsx';
import GoalFormDialog from '../components/GoalFormDialog.jsx';
import { useGoals } from '../hooks/useGoals.js';

const GoalSummary = ({ summary: { monthlySaving, savedAmount, remaining }, goals }) => (
  <SummaryPanel
    items={[
      { label: 'To save each month', value: monthlySaving },
      { label: 'Saved', value: savedAmount },
      { label: 'Left to save', value: remaining },
    ]}
  >
    <JarShelf
      jars={goals.map(({ id, title, percentSaved }) => ({
        id,
        name: title,
        percent: Math.min(percentSaved, 100),
        status: 'goal',
      }))}
    />
  </SummaryPanel>
);

const GoalsPage = () => {
  const { data, error, reload } = useGoals();
  const [toast, setToast] = useState('');
  const [celebrations, setCelebrations] = useState(0);
  // null, { action: 'add' }, or { action: 'edit' | 'delete' | 'save', goal }
  const [dialog, setDialog] = useState(null);

  const dismissToast = useCallback(() => setToast(''), []);
  const closeDialog = () => setDialog(null);
  const finishDialog = (message, { hasReachedGoal = false } = {}) => {
    closeDialog();
    if (hasReachedGoal) setCelebrations((count) => count + 1);
    setToast(message);
    reload();
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="page-title">Savings goals</h1>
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
        <div className="mt-8">
          <Skeleton label="Loading goals" count={3} className="h-40" />
        </div>
      )}

      {data?.goals.length === 0 && (
        <div className="mt-8">
          <EmptyState Icon={Target} title="No savings goals yet">
            Set an amount and a date, such as Rs 120,000 for a laptop by next June. You see how much
            to save each month.
          </EmptyState>
        </div>
      )}

      {data?.goals.length > 0 && (
        <>
          <div className="mt-8">
            <GoalSummary summary={data.summary} goals={data.goals} />
          </div>
          <ul className="mt-5 grid gap-5 xl:grid-cols-2">
            {data.goals.map((goal, index) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                index={index + 1}
                onAddSavings={() => setDialog({ action: 'save', goal })}
                onEdit={() => setDialog({ action: 'edit', goal })}
                onDelete={() => setDialog({ action: 'delete', goal })}
              />
            ))}
          </ul>
        </>
      )}

      {celebrations > 0 && <Confetti key={celebrations} />}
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
