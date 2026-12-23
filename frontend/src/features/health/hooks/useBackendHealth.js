import { useCallback, useEffect, useState } from 'react';
import { fetchHealth } from '../services/healthService.js';

// status: 'checking' | 'healthy' | 'databaseDown' | 'unreachable' | 'error'
export const useBackendHealth = () => {
  const [health, setHealth] = useState({ status: 'checking', message: '' });

  const checkHealth = useCallback(async () => {
    setHealth({ status: 'checking', message: '' });

    try {
      await fetchHealth();
      setHealth({ status: 'healthy', message: '' });
    } catch (error) {
      const statusByCode = { 503: 'databaseDown', null: 'unreachable' };
      setHealth({ status: statusByCode[error.status] ?? 'error', message: error.message });
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return { ...health, checkHealth };
};
