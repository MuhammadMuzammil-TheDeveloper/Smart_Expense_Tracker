import { useCallback, useEffect, useRef, useState } from 'react';

// Runs "load" and keeps its result. "load" must stay the same function between renders
// (defined outside the component, or with useCallback); a new one loads again.
export const useAdminData = (load) => {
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
      const result = await load();
      if (isLatest()) setData(result);
    } catch (loadError) {
      if (isLatest()) setError(loadError.message);
    } finally {
      if (isLatest()) setIsLoading(false);
    }
  }, [load]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, isLoading, reload };
};
