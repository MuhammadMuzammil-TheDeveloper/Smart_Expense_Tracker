import { useState } from 'react';
import Dialog from '../../../components/Dialog.jsx';
import FormField from '../../../components/FormField.jsx';
import Message from '../../../components/Message.jsx';
import SegmentedControl from '../../../components/SegmentedControl.jsx';
import SelectField from '../../../components/SelectField.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { getToday } from '../../../utils/dates.js';
import { toAlertToast } from '../../budgets/budgetAlert.js';
import CategoryPicker from '../../categories/components/CategoryPicker.jsx';
import { useCategories } from '../../categories/hooks/useCategories.js';
import { paymentMethods } from '../paymentMethods.js';
import { createTransaction, updateTransaction } from '../services/transactionService.js';

const typeOptions = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
];

// Adds a transaction or, when "transaction" is passed, edits that one.
const TransactionFormDialog = ({ transaction, onClose, onSaved }) => {
  // The type only chooses which categories to show. The API takes it from the category.
  const [type, setType] = useState(transaction?.type ?? 'expense');
  const { categories, error: categoriesError, reload } = useCategories();

  const form = useApiForm(async (values) => {
    const { budgetAlert } = transaction
      ? await updateTransaction(transaction.id, values)
      : await createTransaction(values);

    if (budgetAlert) {
      onSaved(toAlertToast(budgetAlert));
    } else if (transaction) {
      onSaved('Transaction saved');
    } else {
      onSaved(type === 'income' ? 'Income added' : 'Expense added');
    }
  });
  const hasFieldErrors = Object.keys(form.fieldErrors).length > 0;

  return (
    <Dialog title={transaction ? 'Edit transaction' : 'Add a transaction'} onClose={onClose}>
      <form onSubmit={form.handleSubmit} className="mt-5 grid gap-5">
        {form.formError && !hasFieldErrors && <Message tone="error">{form.formError}</Message>}

        <FormField
          label="Amount (Rs)"
          name="amount"
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          autoComplete="off"
          defaultValue={transaction?.amount}
          error={form.fieldErrors.amount}
        />

        <SegmentedControl
          label="Transaction type"
          options={typeOptions}
          value={type}
          onChange={setType}
        />

        {categories && (
          <CategoryPicker
            key={type}
            categories={categories.filter((category) => category.type === type)}
            defaultValue={transaction?.category?.id}
            error={form.fieldErrors.categoryId}
          />
        )}
        {!categories && !categoriesError && (
          <p role="status" className="text-muted">
            Loading categories
          </p>
        )}
        {categoriesError && (
          <div className="grid justify-items-start gap-3">
            <Message tone="error">Categories could not be loaded. {categoriesError}</Message>
            <button type="button" onClick={reload} className="button-secondary">
              Try again
            </button>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="Date"
            name="date"
            type="date"
            min="2000-01-01"
            max={getToday()}
            defaultValue={transaction?.date ?? getToday()}
            error={form.fieldErrors.date}
          />
          <SelectField
            label="Payment method"
            name="paymentMethod"
            options={paymentMethods}
            defaultValue={transaction?.paymentMethod ?? 'cash'}
            error={form.fieldErrors.paymentMethod}
          />
        </div>

        <FormField
          label="Note (optional)"
          name="note"
          maxLength={200}
          autoComplete="off"
          required={false}
          defaultValue={transaction?.note}
          error={form.fieldErrors.note}
        />

        <div className="mt-1 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="button-secondary">
            Cancel
          </button>
          <button
            type="submit"
            disabled={form.isSubmitting || !categories}
            className="button-primary"
          >
            {transaction ? 'Save transaction' : `Add ${type}`}
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default TransactionFormDialog;
