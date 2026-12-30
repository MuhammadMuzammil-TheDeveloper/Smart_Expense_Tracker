import { Check, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import Message from '../components/Message.jsx';
import Skeleton from '../components/Skeleton.jsx';
import Toast from '../components/Toast.jsx';
import CategoryStacks from '../features/analytics/components/CategoryStacks.jsx';
import SpendingColumns from '../features/analytics/components/SpendingColumns.jsx';
import { useAnalytics } from '../features/analytics/hooks/useAnalytics.js';
import { useAuth } from '../features/auth/hooks/useAuth.js';
import BudgetOverview from '../features/budgets/components/BudgetOverview.jsx';
import { useBudgets } from '../features/budgets/hooks/useBudgets.js';
import { useCategories } from '../features/categories/hooks/useCategories.js';
import GoalOverview from '../features/goals/components/GoalOverview.jsx';
import { useGoals } from '../features/goals/hooks/useGoals.js';
import TransactionFormDialog from '../features/transactions/components/TransactionFormDialog.jsx';
import TransactionRow from '../features/transactions/components/TransactionRow.jsx';
import TransactionSummary from '../features/transactions/components/TransactionSummary.jsx';
import { useTransactions } from '../features/transactions/hooks/useTransactions.js';
import {
  addMonths,
  formatMonth,
  getCurrentMonth,
  getStartOfMonth,
  getToday,
} from '../utils/dates.js';

const HISTORY_MONTHS = 6;

const getGreeting = (hour) => {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

// Shown until the user has recorded a transaction and added a category.
const SetupSteps = ({ hasTransactions, hasOwnCategory }) => {
  const steps = [
    { title: 'Create your account', isDone: true },
    {
      title: 'Record your first income or expense',
      isDone: hasTransactions,
      detail: 'Use the Add transaction button above.',
    },
    {
      title: 'Add a category of your own',
      isDone: hasOwnCategory,
      detail: (
        <Link
          to="/categories"
          state={{ openAddForm: true }}
          className="underline underline-offset-4"
        >
          Add a category
        </Link>
      ),
    },
  ];

  return (
    <section aria-labelledby="setup-heading" className="card">
      <h2 id="setup-heading" className="text-xl font-bold">
        Set up your tracker
      </h2>
      <ol className="mt-5 grid gap-5">
        {steps.map(({ title, detail, isDone }, index) => (
          <li key={title} className="flex gap-4">
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full font-bold ${
                isDone ? 'pop bg-primary text-on-primary' : 'border-2 border-line'
              }`}
            >
              {isDone ? <Check aria-label="Done" className="size-5" /> : index + 1}
            </span>
            <div>
              <p className="pt-1 font-bold">{title}</p>
              {!isDone && <p className="mt-1 text-muted">{detail}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

const RecentTransactions = ({ transactions }) => (
  <section aria-labelledby="recent-heading" className="card">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="recent-heading" className="text-xl font-bold">
        Recent transactions
      </h2>
      {transactions.length > 0 && (
        <Link to="/transactions" viewTransition className="text-link">
          See all
        </Link>
      )}
    </div>
    {transactions.length > 0 ? (
      <ul className="mt-3 divide-y divide-line">
        {transactions.map((transaction, index) => (
          <TransactionRow key={transaction.id} transaction={transaction} index={index} showDate />
        ))}
      </ul>
    ) : (
      <p className="mt-4 text-muted">What you record appears here.</p>
    )}
  </section>
);

const OverviewPage = () => {
  const { user } = useAuth();
  const currentMonth = getCurrentMonth();
  const { categories } = useCategories();
  const month = useTransactions(`from=${getStartOfMonth()}&to=${getToday()}&limit=1`);
  const recent = useTransactions('limit=5');
  const budgets = useBudgets(currentMonth);
  const goals = useGoals();
  const history = useAnalytics(addMonths(currentMonth, 1 - HISTORY_MONTHS), currentMonth);
  const spending = useAnalytics(currentMonth, currentMonth);
  const [isAdding, setIsAdding] = useState(false);
  const [toast, setToast] = useState('');

  const dismissToast = useCallback(() => setToast(''), []);
  const reload = () => {
    month.reload();
    recent.reload();
    budgets.reload();
    goals.reload();
    history.reload();
    spending.reload();
  };

  const error = month.error || recent.error || budgets.error || goals.error || history.error || spending.error;
  const isReady = [month, recent, budgets, goals, history, spending].every(({ data }) => data);
  const hasTransactions = recent.data?.pagination.total > 0;
  // One month alone has nothing to be compared with.
  const hasHistory = history.data?.months.slice(0, -1).some(({ expense }) => expense > 0);
  const hasOwnCategory = categories?.some((category) => !category.isDefault);
  const showSetup = isReady && categories && !(hasTransactions && hasOwnCategory);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="page-title">
          {getGreeting(new Date().getHours())}, {user.name.split(/\s+/)[0]}
        </h1>
        <button type="button" onClick={() => setIsAdding(true)} className="button-primary">
          <Plus aria-hidden="true" className="size-5" />
          Add transaction
        </button>
      </div>

      {error && (
        <div className="mt-8 grid justify-items-start gap-4">
          <Message tone="error">Your overview could not be loaded. {error}</Message>
          <button type="button" onClick={reload} className="button-secondary">
            Try again
          </button>
        </div>
      )}
      {!isReady && !error && (
        <div className="mt-8 grid gap-6">
          <Skeleton label="Loading your overview" className="h-56" />
          <Skeleton
            label="Loading your records"
            count={2}
            className="h-72"
            gridClassName="grid gap-6 xl:grid-cols-2"
          />
        </div>
      )}

      {isReady && !error && (
        <>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">{formatMonth(currentMonth)}</h2>
            <Link to="/reports" viewTransition className="text-link">
              Download report
            </Link>
          </div>
          <div className="mt-3">
            <TransactionSummary summary={month.data.summary}>
              {spending.data.categories.length > 0 && (
                <CategoryStacks
                  categories={spending.data.categories}
                  from={currentMonth}
                  to={currentMonth}
                />
              )}
            </TransactionSummary>
          </div>
          <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
            <div className="enter grid gap-6" style={{ '--i': 2 }}>
              {showSetup && (
                <SetupSteps hasTransactions={hasTransactions} hasOwnCategory={hasOwnCategory} />
              )}
              <BudgetOverview budgets={budgets.data.budgets} />
              {hasHistory && <SpendingColumns months={history.data.months} />}
            </div>
            <div className="enter grid gap-6" style={{ '--i': 3 }}>
              <RecentTransactions transactions={recent.data.transactions} />
              <GoalOverview goals={goals.data.goals} />
            </div>
          </div>
        </>
      )}

      <Toast message={toast} onDismiss={dismissToast} />
      {isAdding && (
        <TransactionFormDialog
          onClose={() => setIsAdding(false)}
          onSaved={(message) => {
            setIsAdding(false);
            setToast(message);
            reload();
          }}
        />
      )}
    </>
  );
};

export default OverviewPage;
