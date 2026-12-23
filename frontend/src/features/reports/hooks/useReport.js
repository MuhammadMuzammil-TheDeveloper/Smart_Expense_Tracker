import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchReport } from '../services/reportService.js';

// Loads the summary of a period. Give either a month, or both days.
export const useReport = ({ month, from, to }) => {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const latestRequestRef = useRef(0);

  const reload = useCallback(async () => {
    latestRequestRef.current += 1;
    const request = latestRequestRef.current;
    // Answers can arrive out of order, so only the newest request may change the state.
    const isLatest = () => request === latestRequestRef.current;

    setError('');
    if (!month && !(from && to)) {
      setReport(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const result = await fetchReport(month ? { month } : { from, to });
      if (isLatest()) setReport(result);
    } catch (loadError) {
      // The API explains a wrong period in "errors".
      if (isLatest()) setError(loadError.errors[0]?.message ?? loadError.message);
    } finally {
      if (isLatest()) setIsLoading(false);
    }
  }, [month, from, to]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { report, error, isLoading, reload };
};
