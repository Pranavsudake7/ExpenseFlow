import api from './api';

export const transactionService = {
  getAll: (params) => api.get('/transactions', { params }),
  getById: (id) => api.get(`/transactions/${id}`),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
  exportCsv: (params) =>
    api.get('/transactions/export', {
      params: {
        ...params,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
      },
      responseType: 'blob',
    }),
  exportCSV: (params) =>
    api.get('/transactions/export', {
      params: {
        ...params,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
      },
      responseType: 'blob',
    }),
};
