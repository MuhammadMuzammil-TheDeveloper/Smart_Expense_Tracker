import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import Message from '../../../components/Message.jsx';
import Toast from '../../../components/Toast.jsx';
import { useCategories } from '../../categories/hooks/useCategories.js';
import DeleteTransactionDialog from '../components/DeleteTransactionDialog.jsx';
import TransactionFilters from '../components/TransactionFilters.jsx';
import TransactionFormDialog from '../components/TransactionFormDialog.jsx';
import TransactionList, { TransactionListSkeleton } from '../components/TransactionList.jsx';
import TransactionSummary from '../components/TransactionSummary.jsx';
import { useTransactions } from '../hooks/useTransactions.js';

const TransactionsPage = () => {
  // The filters are part of the address, so they survive a refresh and the back button.
  const [filters, setFilters] = useSearchParams();
  const { data, error, isLoading, reload } = useTransactions(filters.toString());
  const { categories } = useCategories();
  const [toast, setToast] = useState('');
  // null, { action: 'add' }, or { action: 'edit' | 'delete', transaction }
  const [dialog, setDialog] = useState(null);

  const changeFilters = useCallback(
    (changes) =>
      setFilters(
        (current) => {
          const next = new URLSearchParams(current);
          // A changed filter gives a new list, so begin at its first page.
          next.delete('page');
          Object.entries(changes).forEach(([name, value]) =>
            value ? next.set(name, value) : next.delete(name)
          );
          return next;
        },
        { replace: true }
      ),
    [setFilters]
  );

  // Deleting the only transaction of the last page leaves that page empty.
  const { page, totalPages, total } = data?.pagination ?? {};
  useEffect(() => {
    if (!isLoading && totalPages > 0 && page > totalPages) {
      changeFilters({ page: String(totalPages) });
    }
  }, [isLoading, page, totalPages, changeFilters]);

  const dismissToast = useCallback(() => setToast(''), []);
  const closeDialog = () => setDialog(null);
  const finishDialog = (message) => {
    closeDialog();
    setToast(message);
    reload();
  };
  const goToPage = (nextPage) => {
    changeFilters({ page: String(nextPage) });
    window.scrollTo({ top: 0 });
  };

  const sort = filters.get('sort');
  const hasFilters = [...filters.keys()].some((name) => name !== 'page' && name !== 'sort');

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-4xl font-extrabold tracking-tight">Transactions</h1>
        <button type="button" onClick={() => setDialog({ action: 'add' })} className="button-primary">
          <Plus aria-hidden="true" className="size-5" />
          Add transaction
        </button>
      </div>

      <div className="mt-8 grid gap-5">
        {data && <TransactionSummary summary={data.summary} />}
        <TransactionFilters filters={filters} categories={categories} onChange={changeFilters} />
      </div>

      {error && (
        <div className="mt-6 grid justify-items-start gap-4">
          <Message tone="error">Transactions could not be loaded. {error}</Message>
          <button type="button" onClick={reload} className="button-secondary">
            Try again
          </button>
        </div>
      )}
      {!data && !error && <TransactionListSkeleton />}

      {data && !error && (
        <div aria-busy={isLoading} className={isLoading ? 'opacity-60' : ''}>
          <div className="mt-6 flex min-h-8 flex-wrap items-center gap-x-5 gap-y-1">
            <p role="status" className="text-muted">
              {total === 1 ? '1 transaction' : `${total} transactions`}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => setFilters({}, { replace: true })}
                className="text-link cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>

          {total === 0 ? (
            <p className="mt-4 rounded-xl border-2 border-dashed border-line px-5 py-8 text-muted">
              {hasFilters
                ? 'No transaction matches these filters.'
                : 'Nothing recorded yet. Add your first income or expense to see your balance.'}
            </p>
          ) : (
            <TransactionList
              transactions={data.transactions}
              groupByDay={!sort || sort === 'oldest'}
              onEdit={(transaction) => setDialog({ action: 'edit', transaction })}
              onDelete={(transaction) => setDialog({ action: 'delete', transaction })}
            />
          )}

          {totalPages > 1 && (
            <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
                aria-label="Previous page"
                className="button-secondary px-3"
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
              </button>
              <p>
                Page {page} of {totalPages}
              </p>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => goToPage(page + 1)}
                aria-label="Next page"
                className="button-secondary px-3"
              >
                <ChevronRight aria-hidden="true" className="size-5" />
              </button>
            </nav>
          )}
        </div>
      )}

      <Toast message={toast} onDismiss={dismissToast} />

      {(dialog?.action === 'add' || dialog?.action === 'edit') && (
        <TransactionFormDialog
          transaction={dialog.transaction}
          onClose={closeDialog}
          onSaved={finishDialog}
        />
      )}
      {dialog?.action === 'delete' && (
        <DeleteTransactionDialog
          transaction={dialog.transaction}
          onClose={closeDialog}
          onDeleted={finishDialog}
        />
      )}
    </>
  );
};

export default TransactionsPage;
