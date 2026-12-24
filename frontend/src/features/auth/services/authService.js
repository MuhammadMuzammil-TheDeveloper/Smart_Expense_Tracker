import { apiClient } from '../../../services/apiClient.js';

// register and login resolve to { user, token }
export const register = async (values) => (await apiClient.post('/auth/register', values)).data;

export const login = async (values) => (await apiClient.post('/auth/login', values)).data;

export const logout = () => apiClient.post('/auth/logout');

export const fetchCurrentUser = async () => (await apiClient.get('/auth/me')).data.user;

export const updateProfile = async (values) =>
  (await apiClient.patch('/auth/me', values)).data.user;

// Resolves to { user, token }, because the old token stops working.
export const changePassword = async (values) =>
  (await apiClient.post('/auth/change-password', values)).data;

// These two resolve to the message to show.
export const forgotPassword = async (values) =>
  (await apiClient.post('/auth/forgot-password', values)).message;

export const resetPassword = async (values) =>
  (await apiClient.post('/auth/reset-password', values)).message;
