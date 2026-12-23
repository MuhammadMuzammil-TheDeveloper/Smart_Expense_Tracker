import { ChevronLeft, ChevronRight, Copy, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router';
import Message from '../../../components/Message.jsx';
import Toast from '../../../components/Toast.jsx';
import { addMonths, formatMonth, getCurrentMonth } from '../../../utils/dates.js';
import { formatMoney } from '../../../utils/formatMoney.js';
import BudgetCard from '../components/BudgetCard.jsx';
import BudgetFormDialog from '../components/BudgetFormDialog.jsx';
import DeleteBudgetDialog from '../components/DeleteBudgetDialog.jsx';
import { useBudgets } from '../hooks/useBudgets.js';
import { copyPreviousMonth } from '../services/budgetService.js';

const VALID_MONTH = /^20\d{2}-(0[1-9]|1[0-2])$/;

const MonthPicker = ({ month, onChange }) => (
  <div className="flex items-center gap-1">
    <button
      type="button"
      onClick={() => onChange(addMonths(month, -1))}
      aria-label="Previous month"
      className="icon-button"
    >
      <ChevronLeft aria-hidden="true" className="size-6" />
    </button>
    <h2 aria-live="polite" className="min-w-44 text-center text-xl font-bold">
      {formatMonth(month)}
    </h2>
    <button
      type="button"
      onClick={() => onChange(addMonths(month, 1))}
      aria-label="Next month"
      className="icon-button"
    >
      <ChevronRight aria-hidden="true" className="size-6" />
    </button>
    {month !== getCurrentMonth() && (
      <button
        type="button"
        onClick={() => onChange(getCurrentMonth())}
        className="text-link ml-2 cursor-pointer"
      >
        This month
      </button>
    )}
  </div>
);

const BudgetSummary = ({ summary: { limitAmount, spent, remaining } }) => (
  <dl className="brand-panel grid grid-cols-2 gap-x-6 gap-y-4 rounded-2xl p-5 sm:grid-cols-[1.4fr_1fr_1fr] sm:items-end sm:p-7">
    <div className="col-span-2 sm:col-span-1">
      <dt className="text-white/80">{remaining < 0 ? 'Over all budgets' : 'Left to spend'}</dt>
      <dd className="mt-0.5 text-3xl font-extrabold tracking-tight wrap-anywhere sm:text-4xl">
        {formatMoney(Math.abs(remaining))}
      </dd>
    </div>
    <div>
      <dt className="text-white/80">Budgeted</dt>
      <dd className="mt-0.5 text-lg font-bold wrap-anywhere sm:text-xl">
        {formatMoney(limitAmount)}
      </dd>
    </div>
    <div>
      <dt className="text-white/80">Spent</dt>
      <dd className="mt-0.5 text-lg font-bold wrap-anywhere sm:text-xl">{formatMoney(spent)}</dd>
    </div>
  </dl>
);

const BudgetsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedMonth = searchParams.get('month') ?? '';
  const month = VALID_MONTH.test(requestedMonth) ? requestedMonth : getCurrentMonth();
  const { data, error, reload } = useBudgets(month);
  const [toast, setToast] = useState('');
  const [isCopying, setIsCopying] = useState(false);
  // null, { action: 'add' }, or { action: 'edit' | 'delete', budget }
  const [dialog, setDialog] = useState(null);

  const dismissToast = useCallback(() => setToast(''), []);
  const closeDialog = () => setDialog(null);
  const finishDialog = (message) => {
    closeDialog();
    setToast(message);
    reload();
  };

  const previousMonthName = formatMonth(addMonths(month, -1));
  const handleCopy = async () => {
    setIsCopying(true);
    try {
      const copied = await copyPreviousMonth(month);
      setToast(
        copied > 0
          ? `${copied} ${copied === 1 ? 'budget' : 'budgets'} copied`
          : `${previousMonthName} has no budgets to copy`
      );
      reload();
    } catch (copyError) {
      setToast({ tone: 'exceeded', text: `Budgets were not copied. ${copyError.message}` });
    } finally {
      setIsCopying(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-4xl font-extrabold tracking-tight">Budgets</h1>
        <button
          type="button"
          disabled={!data}
          onClick={() => setDialog({ action: 'add' })}
          className="button-primary"
        >
          <Plus aria-hidden="true" className="size-5" />
          Add budget
        </button>
      </div>

      <div className="mt-6 -ml-2">
        <MonthPicker
          month={month}
          onChange={(next) => setSearchParams({ month: next }, { replace: true })}
        />
      </div>

      {error && (
        <div className="mt-6 grid justify-items-start gap-4">
          <Message tone="error">Budgets could not be loaded. {error}</Message>
          <button type="button" onClick={reload} className="button-secondary">
            Try again
          </button>
        </div>
      )}
      {!data && !error && (
        <div role="status" className="mt-5">
          <span className="sr-only">Loading budgets</span>
          <div
            aria-hidden="true"
            className="h-32 rounded-2xl bg-line/50 motion-safe:animate-pulse"
          />
        </div>
      )}

      {data?.budgets.length === 0 && (
        <div className="mt-5 rounded-2xl border-2 border-dashed border-line px-5 py-8 sm:px-8">
          <p className="text-lg font-bold">No budgets for {formatMonth(month)}</p>
          <p className="mt-1 max-w-prose text-muted">
            Add a limit for a category such as Food. You get an alert at 80% and at 100% of it.
          </p>
          <button
            type="button"
            onClick={handleCopy}
            disabled={isCopying}
            className="button-secondary mt-5 h-auto min-h-12 py-2"
          >
            <Copy aria-hidden="true" className="size-5 shrink-0" />
            Copy from {previousMonthName}
          </button>
        </div>
      )}

      {data?.budgets.length > 0 && (
        <>
          <div className="mt-5">
            <BudgetSummary summary={data.summary} />
          </div>
          <ul className="mt-5 grid gap-5 xl:grid-cols-2">
            {data.budgets.map((budget) => (
              <BudgetCard
                key={budget.id}
                budget={budget}
                onEdit={() => setDialog({ action: 'edit', budget })}
                onDelete={() => setDialog({ action: 'delete', budget })}
              />
            ))}
          </ul>
        </>
      )}

      <Toast message={toast} onDismiss={dismissToast} />

      {(dialog?.action === 'add' || dialog?.action === 'edit') && (
        <BudgetFormDialog
          month={month}
          budget={dialog.budget}
          budgetedIds={data?.budgets.map(({ category }) => category?.id) ?? []}
          onClose={closeDialog}
          onSaved={finishDialog}
        />
      )}
      {dialog?.action === 'delete' && (
        <DeleteBudgetDialog
          budget={dialog.budget}
          onClose={closeDialog}
          onDeleted={finishDialog}
        />
      )}
    </>
  );
};

export default BudgetsPage;
