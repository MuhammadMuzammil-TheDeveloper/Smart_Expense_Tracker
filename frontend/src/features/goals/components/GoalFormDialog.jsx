import Dialog from '../../../components/Dialog.jsx';
import FormField from '../../../components/FormField.jsx';
import Message from '../../../components/Message.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { getTomorrow } from '../../../utils/dates.js';
import { createGoal, updateGoal } from '../services/goalService.js';

// Adds a goal or, when "goal" is passed, edits that one.
const GoalFormDialog = ({ goal, onClose, onSaved }) => {
  const form = useApiForm(async (values) => {
    if (goal) {
      await updateGoal(goal.id, values);
      onSaved('Goal saved');
    } else {
      await createGoal(values);
      onSaved('Goal added');
    }
  });
  const hasFieldErrors = Object.keys(form.fieldErrors).length > 0;

  // A goal whose date has passed may keep that date while something else is changed.
  const tomorrow = getTomorrow();
  const earliestDate = goal && goal.targetDate < tomorrow ? goal.targetDate : tomorrow;

  return (
    <Dialog title={goal ? 'Edit goal' : 'Add a savings goal'} onClose={onClose}>
      <form onSubmit={form.handleSubmit} className="mt-5 grid gap-5">
        {form.formError && !hasFieldErrors && <Message tone="error">{form.formError}</Message>}
        <FormField
          label="What are you saving for?"
          name="title"
          maxLength={60}
          autoComplete="off"
          defaultValue={goal?.title}
          error={form.fieldErrors.title}
        />
        <FormField
          label="Target amount (Rs)"
          name="targetAmount"
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          autoComplete="off"
          defaultValue={goal?.targetAmount}
          error={form.fieldErrors.targetAmount}
        />
        <FormField
          label="Saved so far (Rs)"
          name="savedAmount"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          autoComplete="off"
          defaultValue={goal?.savedAmount ?? 0}
          error={form.fieldErrors.savedAmount}
        />
        <FormField
          label="Target date"
          name="targetDate"
          type="date"
          min={earliestDate}
          max="2100-12-31"
          defaultValue={goal?.targetDate}
          error={form.fieldErrors.targetDate}
        />
        <div className="mt-1 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="button-secondary">
            Cancel
          </button>
          <button type="submit" disabled={form.isSubmitting} className="button-primary">
            {goal ? 'Save goal' : 'Add goal'}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default GoalFormDialog;
