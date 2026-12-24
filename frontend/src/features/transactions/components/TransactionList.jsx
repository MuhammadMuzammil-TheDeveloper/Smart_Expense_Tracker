import Skeleton from '../../../components/Skeleton.jsx';
import { formatDay } from '../../../utils/dates.js';
import TransactionRow from './TransactionRow.jsx';

const LIST = 'divide-y divide-line rounded-2xl bg-surface px-4 shadow-card sm:px-6';

export const TransactionListSkeleton = () => (
  <div className="mt-6">
    <Skeleton label="Loading transactions" count={5} className="h-17" gridClassName="grid gap-3" />
  </div>
);

// Grouped by day, or as one list with the date in each row when sorted by amount.
const TransactionList = ({ transactions, groupByDay, onEdit, onDelete }) => {
  if (!groupByDay) {
    return (
      <ul className={`mt-6 ${LIST}`}>
        {transactions.map((transaction, index) => (
          <TransactionRow
            key={transaction.id}
            transaction={transaction}
            index={index}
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
        {ofDay.map((transaction, index) => (
          <TransactionRow
            key={transaction.id}
            transaction={transaction}
            index={index}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </section>
  ));
};

export default TransactionList;
