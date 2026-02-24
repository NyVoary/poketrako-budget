import { api } from './api';

export const fixedChargesService = {
  list:   ()         => api.get('/fixed-charges'),
  create: (data)     => api.post('/fixed-charges', data),
  update: (id, data) => api.put(`/fixed-charges/${id}`, data),
  delete: (id)       => api.delete(`/fixed-charges/${id}`),
};
