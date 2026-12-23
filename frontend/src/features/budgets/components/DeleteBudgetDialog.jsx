import Dialog from '../../../components/Dialog.jsx';
import Message from '../../../components/Message.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { formatMonth } from '../../../utils/dates.js';
import { deleteBudget } from '../services/budgetService.js';

const DeleteBudgetDialog = ({ budget, onClose, onDeleted }) => {
  const name = budget.category?.name;
  const form = useApiForm(async () => {
    await deleteBudget(budget.id);
    onDeleted(`${name} budget deleted`);
  });

  return (
    <Dialog title={`Delete the ${name} budget?`} onClose={onClose}>
      <form onSubmit={form.handleSubmit} className="mt-4 grid gap-6">
        <p>
          You will get no more alerts for {name} in {formatMonth(budget.month)}. Your transactions
          stay.
        </p>
        {form.formError && <Message tone="error">{form.formError}</Message>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="button-secondary">
            Cancel
          </button>
          <button type="submit" disabled={form.isSubmitting} className="button-primary">
            Delete budget
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default DeleteBudgetDialog;
