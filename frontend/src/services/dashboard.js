import { api } from './api';

export const dashboardService = {
  currentMonth: ()           => api.get('/dashboard/current-month'),
  evolution:    (months = 6)  => api.get(`/dashboard/evolution?months=${months}`),
  comparison:   ()           => api.get('/dashboard/comparison'),
};
