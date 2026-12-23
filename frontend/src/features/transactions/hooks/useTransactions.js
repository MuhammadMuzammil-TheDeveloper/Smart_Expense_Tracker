import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchTransactions } from '../services/transactionService.js';

// Loads the transactions that match "query", a URL query string such as "type=expense&page=2".
// The previous result stays available while the next one loads.
export const useTransactions = (query) => {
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
      const result = await fetchTransactions(Object.fromEntries(new URLSearchParams(query)));
      if (isLatest()) setData(result);
    } catch (loadError) {
      if (isLatest()) setError(loadError.errors[0]?.message ?? loadError.message);
    } finally {
      if (isLatest()) setIsLoading(false);
    }
  }, [query]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, isLoading, reload };
};
