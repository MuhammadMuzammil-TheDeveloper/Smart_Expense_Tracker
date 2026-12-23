import { apiClient } from '../../../services/apiClient.js';

// Resolves to { transactions, summary, pagination }. The summary covers all matching
// transactions, not only the returned page.
export const fetchTransactions = async (params) =>
  (await apiClient.get('/transactions', { params })).data;

export const createTransaction = (values) => apiClient.post('/transactions', values);

export const updateTransaction = (id, values) => apiClient.patch(`/transactions/${id}`, values);

export const deleteTransaction = (id) => apiClient.delete(`/transactions/${id}`);
