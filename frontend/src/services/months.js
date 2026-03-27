import { api } from './api';

export const monthsService = {
  list:        ()                    => api.get('/months'),
  show:        (id)                  => api.get(`/months/${id}`),
  create:      (data)                => api.post('/months', data),
  update:      (id, data)            => api.put(`/months/${id}`, data),
  delete:      (id)                  => api.delete(`/months/${id}`),
  activate:    (data)                => api.post('/months/activate', data),
  close:       (id, data)            => api.post(`/months/${id}/close`, data),
  fixedCharges:(id)                  => api.get(`/months/${id}/fixed-charges`),
  payCharge:   (monthId, chargeId)   => api.post(`/months/${monthId}/fixed-charges/${chargeId}/pay`),
  unpayCharge: (monthId, chargeId)   => api.post(`/months/${monthId}/fixed-charges/${chargeId}/unpay`),
  ignoreCharge:(monthId, chargeId)   => api.post(`/months/${monthId}/fixed-charges/${chargeId}/ignore`),
};
