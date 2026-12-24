import { formatFullDate } from '../../../utils/dates.js';
import { formatMoney } from '../../../utils/formatMoney.js';
import GoalRing from './GoalRing.jsx';

const getAdvice = ({ status, remaining, monthsLeft, monthlySaving, targetDate }) => {
  if (status === 'reached') return 'Goal reached';
  if (status === 'overdue') {
    return `${formatMoney(remaining)} short on ${formatFullDate(targetDate)}. Edit the goal to choose a new date.`;
  }
  if (monthsLeft === 1) return `Save ${formatMoney(remaining)} by ${formatFullDate(targetDate)}`;
  return `Save ${formatMoney(monthlySaving)} a month for ${monthsLeft} months`;
};

const GoalProgress = ({ goal }) => {
  const { title, savedAmount, targetAmount, percentSaved } = goal;

  return (
    <div className="flex items-center gap-5">
      <GoalRing label={`${title} savings`} percentSaved={percentSaved} />
      <div className="min-w-0">
        <p className="wrap-anywhere">
          <strong className="text-xl">{formatMoney(savedAmount)}</strong>{' '}
          <span className="text-muted">of {formatMoney(targetAmount)}</span>
        </p>
        <p className="mt-1.5 font-bold">{getAdvice(goal)}</p>
      </div>
    </div>
  );
};

export default GoalProgress;
