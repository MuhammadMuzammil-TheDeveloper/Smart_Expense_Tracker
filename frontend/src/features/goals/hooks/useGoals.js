import { useCallback, useEffect, useState } from 'react';
import { fetchGoals } from '../services/goalService.js';

export const useGoals = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setError('');
    try {
      setData(await fetchGoals());
    } catch (loadError) {
      setError(loadError.message);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, reload };
};
