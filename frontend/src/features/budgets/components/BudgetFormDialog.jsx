import Dialog from '../../../components/Dialog.jsx';
import FormField from '../../../components/FormField.jsx';
import Message from '../../../components/Message.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { formatMonth } from '../../../utils/dates.js';
import CategoryPicker from '../../categories/components/CategoryPicker.jsx';
import { useCategories } from '../../categories/hooks/useCategories.js';
import { createBudget, updateBudget } from '../services/budgetService.js';

const CategoryChoice = ({ budgetedIds, error }) => {
  const { categories, error: loadError, reload } = useCategories();

  if (loadError) {
    return (
      <div className="grid justify-items-start gap-3">
        <Message tone="error">Categories could not be loaded. {loadError}</Message>
        <button type="button" onClick={reload} className="button-secondary">
          Try again
        </button>
      </div>
    );
  }
  if (!categories) {
    return (
      <p role="status" className="text-muted">
        Loading categories
      </p>
    );
  }

  const available = categories.filter(
    ({ id, type }) => type === 'expense' && !budgetedIds.includes(id)
  );
  if (available.length === 0) {
    return <p>Every expense category already has a budget for this month.</p>;
  }
  return <CategoryPicker categories={available} error={error} />;
};

// Adds a budget to the month or, when "budget" is passed, changes the limit of that one.
const BudgetFormDialog = ({ month, budget, budgetedIds, onClose, onSaved }) => {
  const form = useApiForm(async (values) => {
    if (budget) {
      await updateBudget(budget.id, values);
      onSaved(`${budget.category?.name} budget saved`);
    } else {
      await createBudget({ ...values, month });
      onSaved('Budget added');
    }
  });
  const hasFieldErrors = Object.keys(form.fieldErrors).length > 0;

  return (
    <Dialog
      title={budget ? `Edit ${budget.category?.name} budget` : 'Add a budget'}
      onClose={onClose}
    >
      <form onSubmit={form.handleSubmit} className="mt-2 grid gap-5">
        <p className="text-muted">{formatMonth(month)}</p>
        {form.formError && !hasFieldErrors && <Message tone="error">{form.formError}</Message>}
        <FormField
          label="Monthly limit (Rs)"
          name="limitAmount"
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          autoComplete="off"
          hint="You get an alert at 80% and at 100% of this amount"
          defaultValue={budget?.limitAmount}
          error={form.fieldErrors.limitAmount}
        />
        {!budget && <CategoryChoice budgetedIds={budgetedIds} error={form.fieldErrors.categoryId} />}
        <div className="mt-1 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="button-secondary">
            Cancel
          </button>
          <button type="submit" disabled={form.isSubmitting} className="button-primary">
            {budget ? 'Save budget' : 'Add budget'}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default BudgetFormDialog;
