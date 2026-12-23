import { useCallback, useEffect, useState } from 'react';
import { fetchCategories } from '../services/categoryService.js';

// Loads all categories of the logged-in user. Call reload after changing one.
export const useCategories = () => {
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setError('');
    try {
      setCategories(await fetchCategories());
    } catch (loadError) {
      setError(loadError.message);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { categories, error, reload };
};
