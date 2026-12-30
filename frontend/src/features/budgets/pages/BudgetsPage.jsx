import { Copy, Gauge, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router';
import EmptyState from '../../../components/EmptyState.jsx';
import JarShelf from '../../../components/JarShelf.jsx';
import Message from '../../../components/Message.jsx';
import MonthPicker from '../../../components/MonthPicker.jsx';
import Skeleton from '../../../components/Skeleton.jsx';
import SummaryPanel from '../../../components/SummaryPanel.jsx';
import Toast from '../../../components/Toast.jsx';
import { addMonths, formatMonth, getCurrentMonth } from '../../../utils/dates.js';
import BudgetCard from '../components/BudgetCard.jsx';
import BudgetFormDialog from '../components/BudgetFormDialog.jsx';
import DeleteBudgetDialog from '../components/DeleteBudgetDialog.jsx';
import { useBudgets } from '../hooks/useBudgets.js';
import { copyPreviousMonth } from '../services/budgetService.js';

const VALID_MONTH = /^20\d{2}-(0[1-9]|1[0-2])$/;

const BudgetSummary = ({ summary: { limitAmount, spent, remaining }, budgets }) => (
  <SummaryPanel
    items={[
      {
        label: remaining < 0 ? 'Over all budgets' : 'Left to spend',
        value: Math.abs(remaining),
      },
      { label: 'Budgeted', value: limitAmount },
      { label: 'Spent', value: spent },
    ]}
  >
    <JarShelf
      jars={budgets.map(({ id, category, percentUsed, status }) => ({
        id,
        name: category?.name ?? 'Deleted category',
        percent: percentUsed,
        status,
      }))}
    />
  </SummaryPanel>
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
        <h1 className="page-title">Budgets</h1>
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
        <div className="mt-5">
          <Skeleton label="Loading budgets" count={3} className="h-40" />
        </div>
      )}

      {data?.budgets.length === 0 && (
        <div className="mt-5">
          <EmptyState Icon={Gauge} title={`No budgets for ${formatMonth(month)}`}>
            <p>
              Add a limit for a category such as Food. You get an alert at 80% and at 100% of it.
            </p>
            <button
              type="button"
              onClick={handleCopy}
              disabled={isCopying}
              className="button-secondary mt-5 h-auto min-h-12 py-2 text-ink"
            >
              <Copy aria-hidden="true" className="size-5 shrink-0" />
              Copy from {previousMonthName}
            </button>
          </EmptyState>
        </div>
      )}

      {data?.budgets.length > 0 && (
        <>
          <div className="mt-5">
            <BudgetSummary summary={data.summary} budgets={data.budgets} />
          </div>
          <ul className="mt-5 grid gap-5 xl:grid-cols-2">
            {data.budgets.map((budget, index) => (
              <BudgetCard
                key={budget.id}
                budget={budget}
                index={index + 1}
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
