import { api } from './api';

export const monthsService = {
  list:   ()         => api.get('/months'),
  show:   (id)       => api.get(`/months/${id}`),
  create: (data)     => api.post('/months', data),
  update: (id, data) => api.put(`/months/${id}`, data),
  delete: (id)       => api.delete(`/months/${id}`),
};
