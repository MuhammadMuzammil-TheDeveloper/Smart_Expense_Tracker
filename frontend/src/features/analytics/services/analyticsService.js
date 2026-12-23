import { apiClient } from '../../../services/apiClient.js';

// range: { from, to } as "YYYY-MM". Resolves to { from, to, summary, months, categories }.
export const fetchAnalytics = async (range) =>
  (await apiClient.get('/analytics', { params: range })).data;
