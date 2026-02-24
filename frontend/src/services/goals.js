import { api } from './api';

export const goalsService = {
  list:     ()             => api.get('/goals'),
  show:     (id)           => api.get(`/goals/${id}`),
  create:   (data)         => api.post('/goals', data),
  update:   (id, data)     => api.put(`/goals/${id}`, data),
  delete:   (id)           => api.delete(`/goals/${id}`),
  addFunds: (id, amount)   => api.post(`/goals/${id}/fund`, { amount }),
};
