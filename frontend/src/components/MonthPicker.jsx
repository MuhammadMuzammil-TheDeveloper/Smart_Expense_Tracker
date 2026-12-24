import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addMonths, formatMonth, getCurrentMonth } from '../utils/dates.js';

// month: "YYYY-MM". Set "max" to stop at a month.
const MonthPicker = ({ month, max, onChange }) => (
  <div className="flex items-center gap-1">
    <button
      type="button"
      onClick={() => onChange(addMonths(month, -1))}
      aria-label="Previous month"
      className="icon-button"
    >
      <ChevronLeft aria-hidden="true" className="size-6" />
    </button>
    <h2 aria-live="polite" className="min-w-44 text-center text-xl font-bold">
      <span key={month} className="fade inline-block">
        {formatMonth(month)}
      </span>
    </h2>
    <button
      type="button"
      onClick={() => onChange(addMonths(month, 1))}
      disabled={Boolean(max) && month >= max}
      aria-label="Next month"
      className="icon-button disabled:cursor-default disabled:opacity-40"
    >
      <ChevronRight aria-hidden="true" className="size-6" />
    </button>
    {month !== getCurrentMonth() && (
      <button
        type="button"
        onClick={() => onChange(getCurrentMonth())}
        className="text-link ml-2 cursor-pointer"
      >
        This month
      </button>
    )}
  </div>
);

export default MonthPicker;
