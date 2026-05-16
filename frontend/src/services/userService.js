import api from '../api/axios.js';

export const userService = {
  list: (params) => api.get('/users', { params }).then((res) => res.data),
  get: (id) => api.get(`/users/${id}`).then((res) => res.data),
  updateProfile: (payload) => api.put('/users/profile', payload).then((res) => res.data)
};
