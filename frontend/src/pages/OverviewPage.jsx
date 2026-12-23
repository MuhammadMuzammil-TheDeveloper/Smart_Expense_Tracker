import { Check, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import Message from '../components/Message.jsx';
import Toast from '../components/Toast.jsx';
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
import { formatMonth, getCurrentMonth, getStartOfMonth, getToday } from '../utils/dates.js';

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
    <section aria-labelledby="setup-heading" className="rounded-2xl border-2 border-line p-6">
      <h2 id="setup-heading" className="text-xl font-bold">
        Set up your tracker
      </h2>
      <ol className="mt-5 grid gap-5">
        {steps.map(({ title, detail, isDone }, index) => (
          <li key={title} className="flex gap-4">
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full font-bold ${
                isDone ? 'bg-primary text-on-primary' : 'border-2 border-line'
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
  <section aria-labelledby="recent-heading" className="rounded-2xl bg-surface p-5 sm:p-7">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="recent-heading" className="text-xl font-bold">
        Recent transactions
      </h2>
      {transactions.length > 0 && (
        <Link to="/transactions" className="text-link">
          See all
        </Link>
      )}
    </div>
    {transactions.length > 0 ? (
      <ul className="mt-3 divide-y divide-line">
        {transactions.map((transaction) => (
          <TransactionRow key={transaction.id} transaction={transaction} showDate />
        ))}
      </ul>
    ) : (
      <p className="mt-4 text-muted">What you record appears here.</p>
    )}
  </section>
);

const OverviewPage = () => {
  const { user } = useAuth();
  const { categories } = useCategories();
  const month = useTransactions(`from=${getStartOfMonth()}&to=${getToday()}&limit=1`);
  const recent = useTransactions('limit=5');
  const budgets = useBudgets(getCurrentMonth());
  const goals = useGoals();
  const [isAdding, setIsAdding] = useState(false);
  const [toast, setToast] = useState('');

  const dismissToast = useCallback(() => setToast(''), []);
  const reload = () => {
    month.reload();
    recent.reload();
    budgets.reload();
    goals.reload();
  };

  const error = month.error || recent.error || budgets.error || goals.error;
  const isReady = month.data && recent.data && budgets.data && goals.data;
  const hasTransactions = recent.data?.pagination.total > 0;
  const hasOwnCategory = categories?.some((category) => !category.isDefault);
  const showSetup = isReady && categories && !(hasTransactions && hasOwnCategory);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-4xl font-extrabold tracking-tight wrap-anywhere">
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
        <div role="status" className="mt-8">
          <span className="sr-only">Loading your overview</span>
          <div
            aria-hidden="true"
            className="h-40 rounded-2xl bg-line/50 motion-safe:animate-pulse"
          />
        </div>
      )}

      {isReady && !error && (
        <>
          <section aria-labelledby="month-heading" className="mt-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 id="month-heading" className="text-xl font-bold">
                {formatMonth(getCurrentMonth())}
              </h2>
              <div className="flex gap-5">
                <Link to="/reports" className="text-link">
                  Download report
                </Link>
                <Link to="/analytics" className="text-link">
                  See analytics
                </Link>
              </div>
            </div>
            <TransactionSummary summary={month.data.summary} />
          </section>
          <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
            <div className="grid gap-6">
              {showSetup && (
                <SetupSteps hasTransactions={hasTransactions} hasOwnCategory={hasOwnCategory} />
              )}
              <RecentTransactions transactions={recent.data.transactions} />
            </div>
            <div className="grid gap-6">
              <BudgetOverview budgets={budgets.data.budgets} />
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
