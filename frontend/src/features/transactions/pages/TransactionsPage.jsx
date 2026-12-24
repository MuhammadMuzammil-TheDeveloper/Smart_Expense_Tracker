import { Plus, ReceiptText, SearchX } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import EmptyState from '../../../components/EmptyState.jsx';
import Message from '../../../components/Message.jsx';
import Pagination from '../../../components/Pagination.jsx';
import Toast from '../../../components/Toast.jsx';
import { useCategories } from '../../categories/hooks/useCategories.js';
import DeleteTransactionDialog from '../components/DeleteTransactionDialog.jsx';
import TransactionFilters from '../components/TransactionFilters.jsx';
import TransactionFormDialog from '../components/TransactionFormDialog.jsx';
import TransactionList, { TransactionListSkeleton } from '../components/TransactionList.jsx';
import TransactionSummary from '../components/TransactionSummary.jsx';
import { useTransactions } from '../hooks/useTransactions.js';

const FILTERS = [
  'type',
  'categoryId',
  'paymentMethod',
  'from',
  'to',
  'minAmount',
  'maxAmount',
  'search',
];
const KNOWN_PARAMETERS = [...FILTERS, 'sort', 'page'];

// Links can carry extra parameters, such as "fbclid". The API would refuse them.
const toQuery = (searchParams) =>
  new URLSearchParams(
    [...searchParams].filter(([name]) => KNOWN_PARAMETERS.includes(name))
  ).toString();

const TransactionsPage = () => {
  // The filters are part of the address, so they survive a refresh and the back button.
  const [filters, setFilters] = useSearchParams();
  const { data, error, isLoading, reload } = useTransactions(toQuery(filters));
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sort = filters.get('sort');
  const hasFilters = FILTERS.some((name) => filters.get(name));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="page-title">Transactions</h1>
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
        <div aria-busy={isLoading} className={`transition-opacity ${isLoading ? 'opacity-60' : ''}`}>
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
            <div className="mt-4">
              {hasFilters ? (
                <EmptyState Icon={SearchX} title="No transaction matches these filters">
                  Try other words, a longer period or fewer filters.
                </EmptyState>
              ) : (
                <EmptyState Icon={ReceiptText} title="Nothing recorded yet">
                  Add your first income or expense to see your balance.
                </EmptyState>
              )}
            </div>
          ) : (
            <TransactionList
              transactions={data.transactions}
              groupByDay={!sort || sort === 'oldest'}
              onEdit={(transaction) => setDialog({ action: 'edit', transaction })}
              onDelete={(transaction) => setDialog({ action: 'delete', transaction })}
            />
          )}

          <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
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
