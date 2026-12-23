import { apiClient } from '../../../services/apiClient.js';

// Resolves to { goals, summary }
export const fetchGoals = async () => (await apiClient.get('/goals')).data;

export const createGoal = (values) => apiClient.post('/goals', values);

export const updateGoal = (id, values) => apiClient.patch(`/goals/${id}`, values);

// Resolves to the goal with its new progress.
export const addSavings = async (id, values) =>
  (await apiClient.post(`/goals/${id}/savings`, values)).data.goal;

export const deleteGoal = (id) => apiClient.delete(`/goals/${id}`);
