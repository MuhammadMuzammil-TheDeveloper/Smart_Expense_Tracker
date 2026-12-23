import { formatDay } from '../../../utils/dates.js';
import TransactionRow from './TransactionRow.jsx';

const LIST = 'divide-y divide-line rounded-xl bg-surface px-4 sm:px-5';

export const TransactionListSkeleton = () => (
  <div role="status" className="mt-6">
    <span className="sr-only">Loading transactions</span>
    <div aria-hidden="true" className="grid gap-3">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="h-17 rounded-xl bg-line/50 motion-safe:animate-pulse" />
      ))}
    </div>
  </div>
);

// Grouped by day, or as one list with the date in each row when sorted by amount.
const TransactionList = ({ transactions, groupByDay, onEdit, onDelete }) => {
  if (!groupByDay) {
    return (
      <ul className={`mt-6 ${LIST}`}>
        {transactions.map((transaction) => (
          <TransactionRow
            key={transaction.id}
            transaction={transaction}
            showDate
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </ul>
    );
  }

  return Object.entries(Object.groupBy(transactions, ({ date }) => date)).map(([date, ofDay]) => (
    <section key={date} className="mt-6">
      <h2 className="mb-2 font-bold text-muted">{formatDay(date)}</h2>
      <ul className={LIST}>
        {ofDay.map((transaction) => (
          <TransactionRow
            key={transaction.id}
            transaction={transaction}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </section>
  ));
};

export default TransactionList;
