import { api } from './api';

export const eventsService = {
  list:     ()         => api.get('/events'),
  show:     (id)       => api.get(`/events/${id}`),
  create:   (data)     => api.post('/events', data),
  update:   (id, data) => api.put(`/events/${id}`, data),
  delete:   (id)       => api.delete(`/events/${id}`),
  complete: (id)       => api.post(`/events/${id}/complete`),
};
