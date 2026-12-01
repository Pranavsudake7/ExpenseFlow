import api from './api';

export const goalService = {
  getAll: () => api.get('/goals'),
  create: (data) => api.post('/goals', data),
  update: (id, data) => api.put(`/goals/${id}`, data),
  delete: (id) => api.delete(`/goals/${id}`),
  addFunds: (id, amount) => api.post(`/goals/${id}/fund`, { amount }),
};
