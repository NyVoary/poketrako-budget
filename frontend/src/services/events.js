import { api } from './api';

export const eventsService = {
  list:   ()         => api.get('/events'),
  create: (data)     => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id)       => api.delete(`/events/${id}`),
};
