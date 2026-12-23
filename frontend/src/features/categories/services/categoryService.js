import { apiClient } from '../../../services/apiClient.js';

// Without a type, both expense and income categories are returned.
export const fetchCategories = async (type) =>
  (await apiClient.get('/categories', { params: { type } })).data.categories;

export const createCategory = (values) => apiClient.post('/categories', values);

export const updateCategory = (id, values) => apiClient.patch(`/categories/${id}`, values);

export const deleteCategory = (id) => apiClient.delete(`/categories/${id}`);
