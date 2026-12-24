import { apiClient } from '../../../services/apiClient.js';

export const fetchStatistics = async () => (await apiClient.get('/admin/statistics')).data;

// filters: { search, role, status, page }. Resolves to { users, pagination }.
export const fetchUsers = async (filters) =>
  (await apiClient.get('/admin/users', { params: filters })).data;

// changes: { role } or { isBlocked }
export const updateUser = (id, changes) => apiClient.patch(`/admin/users/${id}`, changes);

export const fetchDefaultCategories = async () =>
  (await apiClient.get('/admin/categories')).data.categories;

export const createDefaultCategory = (values) => apiClient.post('/admin/categories', values);

export const updateDefaultCategory = (id, values) =>
  apiClient.patch(`/admin/categories/${id}`, values);

export const deleteDefaultCategory = (id) => apiClient.delete(`/admin/categories/${id}`);
