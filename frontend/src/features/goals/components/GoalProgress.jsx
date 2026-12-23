import { formatFullDate } from '../../../utils/dates.js';
import { formatMoney } from '../../../utils/formatMoney.js';

const getAdvice = ({ status, remaining, monthsLeft, monthlySaving, targetDate }) => {
  if (status === 'reached') return 'Goal reached';
  if (status === 'overdue') {
    return `${formatMoney(remaining)} short on ${formatFullDate(targetDate)}. Edit the goal to choose a new date.`;
  }
  if (monthsLeft === 1) return `Save ${formatMoney(remaining)} by ${formatFullDate(targetDate)}`;
  return `Save ${formatMoney(monthlySaving)} a month for ${monthsLeft} months`;
};

// The bar uses the main colour: green, amber and red are reserved for budgets.
const GoalProgress = ({ goal }) => {
  const { title, savedAmount, targetAmount, percentSaved } = goal;
  const percent = Math.min(percentSaved, 100);

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p>
          <strong>{formatMoney(savedAmount)}</strong>{' '}
          <span className="text-muted">of {formatMoney(targetAmount)}</span>
        </p>
        <p className="font-bold">{percentSaved}%</p>
      </div>
      <div
        role="progressbar"
        aria-label={`${title} savings`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-2 h-4 overflow-hidden rounded-full bg-line/60"
      >
        <div
          className="h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-3 font-bold">{getAdvice(goal)}</p>
    </div>
  );
};

export default GoalProgress;
