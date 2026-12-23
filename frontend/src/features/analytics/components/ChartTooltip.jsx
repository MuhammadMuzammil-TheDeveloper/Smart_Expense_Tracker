import { formatMonth } from '../../../utils/dates.js';
import { formatMoney } from '../../../utils/formatMoney.js';

// Recharts passes "active" and "payload": one entry for each series at the pointer.
const ChartTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-line bg-surface px-4 py-3 text-ink shadow-lg">
      <p className="text-sm text-muted">{formatMonth(payload[0].payload.month)}</p>
      {payload.map(({ name, value, color }) => (
        <p key={name} className="mt-1 flex items-center gap-2">
          <span aria-hidden="true" className="h-0.5 w-4" style={{ background: color }} />
          <strong>{formatMoney(value)}</strong>
          <span className="text-sm text-muted">{name}</span>
        </p>
      ))}
    </div>
  );
};

export default ChartTooltip;
