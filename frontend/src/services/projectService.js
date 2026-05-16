import api from '../api/axios.js';

export const projectService = {
  list: (params) => api.get('/projects', { params }).then((res) => res.data),
  get: (id) => api.get(`/projects/${id}`).then((res) => res.data),
  create: (payload) => api.post('/projects', payload).then((res) => res.data),
  update: (id, payload) => api.put(`/projects/${id}`, payload).then((res) => res.data),
  remove: (id) => api.delete(`/projects/${id}`).then((res) => res.data)
};
