import SummaryPanel from '../../../components/SummaryPanel.jsx';
import { formatMoney } from '../../../utils/formatMoney.js';
import IncomeJar from './IncomeJar.jsx';

const getSentence = (income, expense) => {
  if (expense > income) return `${formatMoney(expense - income)} more spent than earned`;
  const percent = Math.floor((expense / income) * 100);
  return percent === 0 ? 'Less than 1% of the income is spent' : `${percent}% of the income is spent`;
};

// The whole bar is the larger of the two amounts, and the light part is what was spent.
const FlowBar = ({ income, expense }) => {
  const largest = Math.max(income, expense);
  const toPercent = (amount) => `${(amount / largest) * 100}%`;

  return (
    <div className="mt-6">
      <div aria-hidden="true" className="relative h-4 rounded-full bg-white/20">
        <div
          className="grow-x h-full rounded-full bg-gold motion-safe:transition-[width] motion-safe:duration-700 motion-safe:ease-settle"
          style={{ width: toPercent(expense) }}
        />
        {expense > income && (
          <span
            className="fade absolute -inset-y-1.5 w-1 rounded-full bg-warn ring-2 ring-brand"
            style={{ left: toPercent(income), '--delay': '700ms' }}
          />
        )}
      </div>
      <p className="mt-2.5 text-white/90">{getSentence(income, expense)}</p>
    </div>
  );
};

// Totals of transactions, with a jar as a picture. "children" replace the jar.
const TransactionSummary = ({ summary: { income, expense, balance }, children }) => (
  <SummaryPanel
    items={[
      { label: 'Balance', value: balance },
      { label: 'Income', value: income },
      { label: 'Expenses', value: expense },
    ]}
    aside={!children && (income > 0 || expense > 0) && <IncomeJar income={income} expense={expense} />}
  >
    {income > 0 && expense > 0 && <FlowBar income={income} expense={expense} />}
    {children}
  </SummaryPanel>
);

export default TransactionSummary;
