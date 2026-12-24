import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react';
import { formatMoney } from '../utils/formatMoney.js';

// The two alert points of the project: 80% and 100% of a budget.
const FIRST_ALERT = 0.8;
const LIMIT = 1;
// The bar ends at 125%, so going over the limit stays visible.
const SCALE_END = 1.25;

const toWidth = (ratio) => `${(Math.min(ratio, SCALE_END) / SCALE_END) * 100}%`;

const toPaisa = (amount) => Math.round(amount * 100);

const getState = (spent, limit) => {
  // Whole paisa and whole percents, exactly as the API decides about alerts.
  const percent = Math.floor((toPaisa(spent) * 100) / toPaisa(limit));

  if (percent >= LIMIT * 100) {
    const over = spent - limit;
    return {
      Icon: CircleAlert,
      color: 'bg-over',
      text: over > 0 ? `${formatMoney(over)} over the limit` : 'Limit reached',
    };
  }
  if (percent >= FIRST_ALERT * 100) {
    return {
      Icon: TriangleAlert,
      color: 'bg-warn',
      text: `${percent}% used, ${formatMoney(limit - spent)} left`,
    };
  }
  return {
    Icon: CircleCheck,
    color: 'bg-safe',
    text: `Within budget, ${formatMoney(limit - spent)} left`,
  };
};

// Set "announce" when the amount changes on screen, so screen readers report the new state.
const BudgetMeter = ({ label, spent, limit, announce = false }) => {
  const { Icon, color, text } = getState(spent, limit);

  return (
    <div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(spent, limit)}
        aria-valuetext={text}
        className="relative h-9"
      >
        <div className="h-full overflow-hidden rounded-lg bg-line/60">
          <div
            className={`grow-x h-full rounded-r-sm motion-safe:transition-[width,background-color] motion-safe:duration-700 motion-safe:ease-settle ${color}`}
            style={{ width: toWidth(spent / limit) }}
          />
        </div>
        {[FIRST_ALERT, LIMIT].map((point) => (
          <span
            key={point}
            style={{ left: toWidth(point) }}
            className="absolute -inset-y-1 w-0.5 bg-ink"
          />
        ))}
      </div>
      <div aria-hidden="true" className="relative mt-2 h-5 text-sm text-muted">
        {[FIRST_ALERT, LIMIT].map((point) => (
          <span key={point} style={{ left: toWidth(point) }} className="absolute -translate-x-1/2">
            {point * 100}%
          </span>
        ))}
      </div>
      <p role={announce ? 'status' : undefined} className="mt-1 flex items-center gap-2 font-bold">
        <Icon key={color} aria-hidden="true" className="pop size-5 shrink-0" />
        {text}
      </p>
    </div>
  );
};

export default BudgetMeter;
