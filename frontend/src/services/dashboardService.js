import api from '../api/axios.js';

export const dashboardService = {
  stats: () => api.get('/dashboard').then((res) => res.data)
};
