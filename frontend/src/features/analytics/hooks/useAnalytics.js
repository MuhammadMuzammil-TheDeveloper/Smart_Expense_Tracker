import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchAnalytics } from '../services/analyticsService.js';

// Loads the numbers of a range of months. The previous ones stay visible while the next load.
export const useAnalytics = (from, to) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const latestRequestRef = useRef(0);

  const reload = useCallback(async () => {
    latestRequestRef.current += 1;
    const request = latestRequestRef.current;
    // Answers can arrive out of order, so only the newest request may change the state.
    const isLatest = () => request === latestRequestRef.current;

    setIsLoading(true);
    setError('');
    try {
      const result = await fetchAnalytics({ from, to });
      if (isLatest()) setData(result);
    } catch (loadError) {
      if (isLatest()) setError(loadError.message);
    } finally {
      if (isLatest()) setIsLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, isLoading, reload };
};
