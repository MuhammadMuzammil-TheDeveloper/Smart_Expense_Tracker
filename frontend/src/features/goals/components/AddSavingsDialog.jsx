import Dialog from '../../../components/Dialog.jsx';
import FormField from '../../../components/FormField.jsx';
import Message from '../../../components/Message.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { formatMoney } from '../../../utils/formatMoney.js';
import { addSavings } from '../services/goalService.js';

const AddSavingsDialog = ({ goal, onClose, onSaved }) => {
  const form = useApiForm(async (values) => {
    const { status } = await addSavings(goal.id, values);
    if (status === 'reached') {
      onSaved(`You reached your goal: ${goal.title}`, { hasReachedGoal: true });
    } else {
      onSaved('Savings added');
    }
  });

  return (
    <Dialog title={`Add savings to ${goal.title}`} onClose={onClose}>
      <form onSubmit={form.handleSubmit} className="mt-5 grid gap-5">
        {form.formError && !form.fieldErrors.amount && (
          <Message tone="error">{form.formError}</Message>
        )}
        <FormField
          label="Amount (Rs)"
          name="amount"
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          autoComplete="off"
          hint={`${formatMoney(goal.remaining)} left to save`}
          error={form.fieldErrors.amount}
        />
        <div className="mt-1 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="button-secondary">
            Cancel
          </button>
          <button type="submit" disabled={form.isSubmitting} className="button-primary">
            Add savings
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default AddSavingsDialog;
