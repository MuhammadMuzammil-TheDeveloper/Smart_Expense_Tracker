import { apiClient } from '../../../services/apiClient.js';

// Resolves to { transactions, summary, pagination }. The summary covers all matching
// transactions, not only the returned page.
export const fetchTransactions = async (params) =>
  (await apiClient.get('/transactions', { params })).data;

// Both resolve to { transaction, budgetAlert }. budgetAlert is the budget that this change moved
// to 80% or 100%, or null.
export const createTransaction = async (values) =>
  (await apiClient.post('/transactions', values)).data;

export const updateTransaction = async (id, values) =>
  (await apiClient.patch(`/transactions/${id}`, values)).data;

export const deleteTransaction = (id) => apiClient.delete(`/transactions/${id}`);
