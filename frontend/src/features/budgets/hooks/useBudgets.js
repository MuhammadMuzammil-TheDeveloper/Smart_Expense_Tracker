import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchBudgets } from '../services/budgetService.js';

// Loads the budgets of one month ("YYYY-MM") with what has been spent on each.
export const useBudgets = (month) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const latestRequestRef = useRef(0);

  const reload = useCallback(async () => {
    latestRequestRef.current += 1;
    const request = latestRequestRef.current;
    // Switching months quickly can bring answers out of order. Only the newest one counts.
    const isLatest = () => request === latestRequestRef.current;

    setError('');
    try {
      const result = await fetchBudgets(month);
      if (isLatest()) setData(result);
    } catch (loadError) {
      if (isLatest()) setError(loadError.errors[0]?.message ?? loadError.message);
    }
  }, [month]);

  useEffect(() => {
    reload();
  }, [reload]);

  // Never show the numbers of another month under the new heading.
  return { data: data?.month === month ? data : null, error, reload };
};
