import { Check } from 'lucide-react';
import AnimatedNumber from '../../../components/AnimatedNumber.jsx';

const RADIUS = 42;
const LENGTH = 2 * Math.PI * RADIUS;

const formatPercent = (value) => `${value}%`;

// The ring closes as the savings grow. The main colour, because green means "within budget".
const GoalRing = ({ label, percentSaved }) => {
  const percent = Math.min(percentSaved, 100);
  const isFull = percent === 100;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="relative size-24 shrink-0"
    >
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="11" className="stroke-line/70" />
        {percent > 0 && (
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH * (1 - percent / 100)}
            className="goal-ring stroke-primary"
            style={{ '--length': LENGTH }}
          />
        )}
      </svg>
      <span
        aria-hidden="true"
        className="absolute inset-0 grid place-items-center text-lg font-extrabold"
      >
        {isFull ? (
          <Check className="pop size-9" style={{ '--delay': '500ms' }} strokeWidth={3} />
        ) : (
          <AnimatedNumber value={percentSaved} format={formatPercent} />
        )}
      </span>
    </div>
  );
};

export default GoalRing;
