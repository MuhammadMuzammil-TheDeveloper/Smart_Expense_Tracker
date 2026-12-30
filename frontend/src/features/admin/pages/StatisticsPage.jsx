import AnimatedNumber from '../../../components/AnimatedNumber.jsx';
import { formatMonth } from '../../../utils/dates.js';
import BarList from '../components/BarList.jsx';
import LoadState from '../components/LoadState.jsx';
import { useAdminData } from '../hooks/useAdminData.js';
import { fetchStatistics } from '../services/adminService.js';

const formatCount = (count) => count.toLocaleString('en');

const StatisticsPage = () => {
  const { data, error, reload } = useAdminData(fetchStatistics);
  if (!data || error) return <LoadState error={error} onRetry={reload} />;

  const { users, records, signups, topCategories } = data;
  const recordCounts = [
    ['Transactions', records.transactions],
    ['Budgets', records.budgets],
    ['Savings goals', records.goals],
    ['Custom categories', records.customCategories],
  ];

  return (
    <div className="mt-8 grid gap-6">
      <dl className="brand-panel enter grid grid-cols-2 gap-x-6 gap-y-5 rounded-3xl p-6 shadow-card sm:grid-cols-[1.4fr_1fr_1fr_1fr] sm:items-end sm:p-7">
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-white/90">Users</dt>
          <dd className="mt-0.5 text-5xl font-display font-extrabold tracking-tight">
            <AnimatedNumber value={users.total} format={formatCount} />
          </dd>
        </div>
        {[
          ['Active, last 30 days', users.active],
          ['New this month', users.newThisMonth],
          ['Blocked', users.blocked],
        ].map(([label, count]) => (
          <div key={label}>
            <dt className="text-white/90">{label}</dt>
            <dd className="mt-0.5 text-xl font-bold"><AnimatedNumber value={count} format={formatCount} /></dd>
          </div>
        ))}
      </dl>

      <dl className="card enter grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
        {recordCounts.map(([label, count]) => (
          <div key={label}>
            <dt className="text-muted">{label}</dt>
            <dd className="mt-0.5 text-xl font-bold"><AnimatedNumber value={count} format={formatCount} /></dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <BarList
          title="New users"
          note="Accounts created in each month"
          items={signups.map(({ month, count }) => ({ id: month, label: formatMonth(month), count }))}
        />
        <BarList
          title="Most used default categories"
          note="Transactions of all users"
          emptyText="No transactions yet."
          items={topCategories.map(({ id, name, transactionCount }) => ({
            id,
            label: name,
            count: transactionCount,
          }))}
        />
      </div>

      <p className="text-muted">
        Active users recorded something in the last 30 days. Amounts and notes stay private, also
        from admins.
      </p>
    </div>
  );
};

export default StatisticsPage;
