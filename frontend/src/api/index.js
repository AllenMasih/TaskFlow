import api from './client.js';

export const authApi = {
  signup: (data) => api.post('/auth/signup', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const dashboardApi = {
  get: () => api.get('/dashboard').then((r) => r.data),
};

export const projectsApi = {
  list: () => api.get('/projects').then((r) => r.data),
  get: (id) => api.get(`/projects/${id}`).then((r) => r.data),
  create: (data) => api.post('/projects', data).then((r) => r.data),
  update: (id, data) => api.patch(`/projects/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/projects/${id}`).then((r) => r.data),
  members: {
    list: (projectId) => api.get(`/projects/${projectId}/members`).then((r) => r.data),
    add: (projectId, data) => api.post(`/projects/${projectId}/members`, data).then((r) => r.data),
    updateRole: (projectId, userId, data) =>
      api.patch(`/projects/${projectId}/members/${userId}`, data).then((r) => r.data),
    remove: (projectId, userId) =>
      api.delete(`/projects/${projectId}/members/${userId}`).then((r) => r.data),
  },
  tasks: {
    list: (projectId, params) =>
      api.get(`/projects/${projectId}/tasks`, { params }).then((r) => r.data),
    create: (projectId, data) => api.post(`/projects/${projectId}/tasks`, data).then((r) => r.data),
    update: (projectId, taskId, data) =>
      api.patch(`/projects/${projectId}/tasks/${taskId}`, data).then((r) => r.data),
    remove: (projectId, taskId) =>
      api.delete(`/projects/${projectId}/tasks/${taskId}`).then((r) => r.data),
  },
};
