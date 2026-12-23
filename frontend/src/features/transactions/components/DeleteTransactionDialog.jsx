import Dialog from '../../../components/Dialog.jsx';
import Message from '../../../components/Message.jsx';
import { useApiForm } from '../../../hooks/useApiForm.js';
import { formatDay } from '../../../utils/dates.js';
import { formatMoney } from '../../../utils/formatMoney.js';
import { deleteTransaction } from '../services/transactionService.js';

const DeleteTransactionDialog = ({ transaction, onClose, onDeleted }) => {
  const form = useApiForm(async () => {
    await deleteTransaction(transaction.id);
    onDeleted('Transaction deleted');
  });

  return (
    <Dialog title="Delete this transaction?" onClose={onClose}>
      <form onSubmit={form.handleSubmit} className="mt-4 grid gap-6">
        <p>
          <strong>
            {transaction.category?.name}, {formatMoney(transaction.amount)}
          </strong>{' '}
          ({formatDay(transaction.date)}). You cannot undo this.
        </p>
        {form.formError && <Message tone="error">{form.formError}</Message>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="button-secondary">
            Cancel
          </button>
          <button type="submit" disabled={form.isSubmitting} className="button-primary">
            Delete transaction
          </button>
        </div>
      </form>
    </Dialog>
  );
};

export default DeleteTransactionDialog;
