import { apiClient } from '../../../services/apiClient.js';

export const fetchHealth = async () => {
  const { data } = await apiClient.get('/health');
  return data;
};
