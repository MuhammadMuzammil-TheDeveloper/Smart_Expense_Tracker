import { apiClient } from '../../../services/apiClient.js';

// period: { month } or { from, to }
export const fetchReport = async (period) =>
  (await apiClient.get('/reports', { params: period })).data.report;

// Resolves to a Blob. format: "pdf" or "csv"
export const fetchReportFile = (period, format) =>
  apiClient.get(`/reports/${format}`, {
    params: period,
    responseType: 'blob',
    // A long report takes the server a few seconds.
    timeout: 60000,
  });
