import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router';
import FormField from '../../../components/FormField.jsx';
import Message from '../../../components/Message.jsx';
import MonthPicker from '../../../components/MonthPicker.jsx';
import SegmentedControl from '../../../components/SegmentedControl.jsx';
import Toast from '../../../components/Toast.jsx';
import {
  formatFullDate,
  getCurrentMonth,
  getLastDayOfMonth,
  getStartOfMonth,
  getToday,
} from '../../../utils/dates.js';
import TransactionSummary from '../../transactions/components/TransactionSummary.jsx';
import DownloadButtons from '../components/DownloadButtons.jsx';
import ReportCategories from '../components/ReportCategories.jsx';
import { useReport } from '../hooks/useReport.js';

const modes = [
  { value: 'month', label: 'Month' },
  { value: 'range', label: 'Date range' },
];

const MONTH_PATTERN = /^20\d{2}-(0[1-9]|1[0-2])$/;

// The address holds the period: ?month=2026-12, or ?from=2026-12-01&to=2026-12-15
const readPeriod = (searchParams) => {
  if (searchParams.has('from') || searchParams.has('to')) {
    return { from: searchParams.get('from') ?? '', to: searchParams.get('to') ?? '' };
  }
  const month = searchParams.get('month') ?? '';
  return { month: MONTH_PATTERN.test(month) ? month : getCurrentMonth() };
};

const getContents = ({ transactionCount, budgets }) => {
  if (transactionCount === 0) return 'Nothing recorded in this period.';
  const transactions = transactionCount === 1 ? '1 transaction' : `${transactionCount} transactions`;
  const summary = budgets.length > 0 ? 'the totals, categories and budgets' : 'the totals and categories';
  return `The PDF has ${summary}, and a list of ${transactions}. The CSV has only the list, for Excel or Google Sheets.`;
};

const ReportsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [toast, setToast] = useState('');
  const dismissToast = useCallback(() => setToast(''), []);

  const period = readPeriod(searchParams);
  const { report, error, isLoading, reload } = useReport(period);
  const setPeriod = (next) => setSearchParams(next, { replace: true });

  const handleModeChange = (mode) => {
    if (mode === 'month') {
      setPeriod({ month: getCurrentMonth() });
    } else if (period.month) {
      // Start with the days of the month that was shown.
      const isCurrent = period.month === getCurrentMonth();
      setPeriod(
        isCurrent
          ? { from: getStartOfMonth(), to: getToday() }
          : { from: `${period.month}-01`, to: getLastDayOfMonth(period.month) }
      );
    }
  };

  return (
    <>
      <h1 className="text-4xl font-extrabold tracking-tight">Reports</h1>
      <p className="mt-2 text-muted">Download your records as a PDF or CSV file.</p>

      <div className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-5">
        <SegmentedControl
          label="Period"
          options={modes}
          value={period.month ? 'month' : 'range'}
          onChange={handleModeChange}
        />
        {period.month ? (
          <MonthPicker
            month={period.month}
            max={getCurrentMonth()}
            onChange={(month) => setPeriod({ month })}
          />
        ) : (
          <div className="grid w-full grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:w-auto">
            <FormField
              label="From"
              type="date"
              value={period.from}
              max={period.to || getToday()}
              onChange={(event) => setPeriod({ ...period, from: event.target.value })}
            />
            <FormField
              label="To"
              type="date"
              value={period.to}
              min={period.from}
              max={getToday()}
              onChange={(event) => setPeriod({ ...period, to: event.target.value })}
            />
          </div>
        )}
      </div>

      <div className="mt-8">
        {error && (
          <div className="grid justify-items-start gap-4">
            <Message tone="error">{error}</Message>
            <button type="button" onClick={reload} className="button-secondary">
              Try again
            </button>
          </div>
        )}
        {!report && !error && isLoading && (
          <div role="status">
            <span className="sr-only">Loading report</span>
            <div
              aria-hidden="true"
              className="h-64 rounded-2xl bg-line/50 motion-safe:animate-pulse"
            />
          </div>
        )}
        {!report && !error && !isLoading && (
          <Message>Choose a start date and an end date.</Message>
        )}

        {report && !error && (
          <div aria-busy={isLoading} className={`grid gap-6 ${isLoading ? 'opacity-60' : ''}`}>
            <TransactionSummary summary={report.summary} />
            <div>
              <p className="font-bold">
                {formatFullDate(report.from)} to {formatFullDate(report.to)}
              </p>
              <p className="mt-1 mb-5 max-w-prose text-muted">{getContents(report)}</p>
              <DownloadButtons
                report={report}
                disabled={isLoading || report.transactionCount === 0}
                onDownloaded={setToast}
              />
            </div>
            {report.transactionCount > 0 && (
              <div className="grid items-start gap-6 xl:grid-cols-2">
                <ReportCategories
                  title="Spending by category"
                  emptyText="No expenses in this period."
                  categories={report.expenseCategories}
                />
                <ReportCategories
                  title="Income by category"
                  emptyText="No income in this period."
                  categories={report.incomeCategories}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <Toast message={toast} onDismiss={dismissToast} />
    </>
  );
};

export default ReportsPage;
