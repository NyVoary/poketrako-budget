import { api } from './api';

export const transactionsService = {
  list:   (monthId)           => api.get(`/months/${monthId}/transactions`),
  create: (monthId, data)     => api.post(`/months/${monthId}/transactions`, data),
  update: (monthId, id, data) => api.put(`/months/${monthId}/transactions/${id}`, data),
  delete: (monthId, id)       => api.delete(`/months/${monthId}/transactions/${id}`),
  settle: (monthId, id, amount) => api.post(`/months/${monthId}/transactions/${id}/settle`, { amount }),
  ignore: (monthId, id)         => api.post(`/months/${monthId}/transactions/${id}/ignore`),
};
