import api from './api';

export const analyticsService = {
  getSummary: (params) => api.get('/analytics/summary', { params }),
  getTrends: (params) => api.get('/analytics/trends', { params }),
  getCategories: (params) => api.get('/analytics/categories', { params }),
  getAccounts: () => api.get('/analytics/accounts'),
};
