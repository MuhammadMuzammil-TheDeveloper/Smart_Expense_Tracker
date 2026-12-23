import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import Message from '../../../components/Message.jsx';
import SelectField from '../../../components/SelectField.jsx';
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
      <TransactionSummary summary={summary} />
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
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
          <h1 className="text-4xl font-extrabold tracking-tight">Analytics</h1>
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
        <div role="status" className="mt-8">
          <span className="sr-only">Loading analytics</span>
          <div
            aria-hidden="true"
            className="h-80 rounded-2xl bg-line/50 motion-safe:animate-pulse"
          />
        </div>
      )}

      {data && !error && (
        <div aria-busy={isLoading} className={`mt-8 ${isLoading ? 'opacity-60' : ''}`}>
          {isEmpty ? (
            <div className="rounded-2xl border-2 border-dashed border-line px-5 py-8 sm:px-8">
              <p className="text-lg font-bold">Nothing recorded in this period</p>
              <p className="mt-1 max-w-prose text-muted">
                Your charts appear once there are transactions. Choose another period or{' '}
                <Link to="/transactions" className="text-link">
                  add a transaction
                </Link>
                .
              </p>
            </div>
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

      {budgets.data && (
        <div className="mt-6">
          <BudgetOverview title="Budgets this month" budgets={budgets.data.budgets} />
        </div>
      )}
    </>
  );
};

export default AnalyticsPage;
