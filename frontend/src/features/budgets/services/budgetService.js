import { apiClient } from '../../../services/apiClient.js';

// Resolves to { month, budgets, summary }
export const fetchBudgets = async (month) =>
  (await apiClient.get('/budgets', { params: { month } })).data;

export const createBudget = (values) => apiClient.post('/budgets', values);

export const updateBudget = (id, values) => apiClient.patch(`/budgets/${id}`, values);

export const deleteBudget = (id) => apiClient.delete(`/budgets/${id}`);

// Resolves to the number of budgets that were added to "month".
export const copyPreviousMonth = async (month) =>
  (await apiClient.post('/budgets/copy-previous', { month })).data.copied;
