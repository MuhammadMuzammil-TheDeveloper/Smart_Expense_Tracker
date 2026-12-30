import { ChartNoAxesColumn } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import EmptyState from '../../../components/EmptyState.jsx';
import Message from '../../../components/Message.jsx';
import SelectField from '../../../components/SelectField.jsx';
import Skeleton from '../../../components/Skeleton.jsx';
import {
  formatMonth,
  formatShortMonth,
  getCurrentMonth,
  getLastDayOfMonth,
} from '../../../utils/dates.js';
import BudgetOverview from '../../budgets/components/BudgetOverview.jsx';
import { useBudgets } from '../../budgets/hooks/useBudgets.js';
import TransactionSummary from '../../transactions/components/TransactionSummary.jsx';
import CategoryShareChart from '../components/CategoryShareChart.jsx';
import CategoryStacks from '../components/CategoryStacks.jsx';
import ChartCard from '../components/ChartCard.jsx';
import IncomeExpenseChart from '../components/IncomeExpenseChart.jsx';
import SpendingTrendChart from '../components/SpendingTrendChart.jsx';
import TopCategories from '../components/TopCategories.jsx';
import { useAnalytics } from '../hooks/useAnalytics.js';
import { findPeriod, periods } from '../periods.js';

const Charts = ({ data }) => {
  const { from, to, summary, categories } = data;
  const months = useMemo(
    () => data.months.map((entry) => ({ ...entry, label: formatShortMonth(entry.month) })),
    [data]
  );

  return (
    <>
      <TransactionSummary summary={summary}>
        {categories.length > 0 && <CategoryStacks categories={categories} from={from} to={to} />}
      </TransactionSummary>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <SpendingTrendChart months={months} />
        <IncomeExpenseChart months={months} />
        {categories.length > 0 ? (
          <>
            <CategoryShareChart categories={categories} total={summary.expense} />
            <TopCategories categories={categories} from={from} to={to} />
          </>
        ) : (
          <ChartCard title="Spending by category">
            <p className="text-muted">No expenses in this period.</p>
          </ChartCard>
        )}
      </div>
    </>
  );
};

const getReportLink = ({ from, to }) =>
  from === to
    ? `/reports?month=${from}`
    : `/reports?from=${from}-01&to=${getLastDayOfMonth(to)}`;

const AnalyticsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const period = findPeriod(searchParams.get('period'));
  const { from, to } = period.getRange();
  const { data, error, isLoading, reload } = useAnalytics(from, to);
  const budgets = useBudgets(getCurrentMonth());

  const isEmpty = data?.summary.income === 0 && data?.summary.expense === 0;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="mt-2 text-muted">
            {from === to ? formatMonth(from) : `${formatMonth(from)} to ${formatMonth(to)}`}
          </p>
        </div>
        <div className="w-full sm:w-56">
          <SelectField
            label="Period"
            options={periods}
            value={period.value}
            onChange={(event) => setSearchParams({ period: event.target.value }, { replace: true })}
          />
        </div>
      </div>

      {error && (
        <div className="mt-8 grid justify-items-start gap-4">
          <Message tone="error">Analytics could not be loaded. {error}</Message>
          <button type="button" onClick={reload} className="button-secondary">
            Try again
          </button>
        </div>
      )}
      {!data && !error && (
        <div className="mt-8 grid gap-6">
          <Skeleton label="Loading analytics" className="h-44" />
          <Skeleton label="Loading charts" count={2} className="h-80" gridClassName="grid gap-6 xl:grid-cols-2" />
        </div>
      )}

      {data && !error && (
        <div aria-busy={isLoading} className={`mt-8 transition-opacity ${isLoading ? 'opacity-60' : ''}`}>
          {isEmpty ? (
            <EmptyState Icon={ChartNoAxesColumn} title="Nothing recorded in this period">
              Your charts appear once there are transactions. Choose another period or{' '}
              <Link to="/transactions" viewTransition className="text-link">
                add a transaction
              </Link>
              .
            </EmptyState>
          ) : (
            <Charts data={data} />
          )}
        </div>
      )}

      {data && !isEmpty && !error && (
        <p className="mt-6">
          <Link to={getReportLink(data)} className="text-link">
            Download a report of this period
          </Link>
        </p>
      )}

      {budgets.error && (
        <div className="mt-6 grid justify-items-start gap-4">
          <Message tone="error">Budgets could not be loaded. {budgets.error}</Message>
          <button type="button" onClick={budgets.reload} className="button-secondary">
            Load budgets again
          </button>
        </div>
      )}
      {budgets.data && !budgets.error && (
        <div className="mt-6">
          <BudgetOverview title="Budgets this month" budgets={budgets.data.budgets} />
        </div>
      )}
    </>
  );
};

export default AnalyticsPage;
