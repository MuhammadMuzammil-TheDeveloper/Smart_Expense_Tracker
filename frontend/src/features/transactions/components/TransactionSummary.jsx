import { formatMoney } from '../../../utils/formatMoney.js';

// The totals of all transactions that match the current filters.
const TransactionSummary = ({ summary: { income, expense, balance } }) => (
  <dl className="brand-panel grid grid-cols-2 gap-x-6 gap-y-4 rounded-2xl p-5 sm:grid-cols-[1.4fr_1fr_1fr] sm:items-end sm:p-7">
    <div className="col-span-2 sm:col-span-1">
      <dt className="text-white/80">Balance</dt>
      <dd className="mt-0.5 text-3xl font-extrabold tracking-tight wrap-anywhere sm:text-4xl">
        {formatMoney(balance)}
      </dd>
    </div>
    <div>
      <dt className="text-white/80">Income</dt>
      <dd className="mt-0.5 text-lg font-bold wrap-anywhere sm:text-xl">{formatMoney(income)}</dd>
    </div>
    <div>
      <dt className="text-white/80">Expenses</dt>
      <dd className="mt-0.5 text-lg font-bold wrap-anywhere sm:text-xl">{formatMoney(expense)}</dd>
    </div>
  </dl>
);

export default TransactionSummary;
