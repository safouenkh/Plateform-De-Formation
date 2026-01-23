import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000,
});

// Intercepteur pour ajouter le token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  login: async (data) => {
    const response = await api.post('/auth/login', data);
    // Normaliser la réponse (l'API retourne { success, data: { user, token } })
    if (response.data.data) {
      return { data: response.data.data };
    }
    return response;
  },
  register: async (data) => {
    const config = data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    const response = await api.post('/auth/register', data, config);
    // Normaliser la réponse (l'API retourne { success, data: { user, token } })
    if (response.data.data) {
      return { data: response.data.data };
    }
    return response;
  },
  logout: () => api.post('/auth/logout'),
  me: async () => {
    const response = await api.get('/auth/user');
    // L'API retourne { success, message, data: user }
    // On normalise en { data: { user: ... } }
    if (response.data.data) {
      return { data: { user: response.data.data } };
    }
    return response;
  },
  updateProfile: (data) => {
    const config = data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    // Si c'est du FormData et qu'on veut faire un PUT, Laravel préfère souvent POST avec _method=PUT
    if (data instanceof FormData) {
      data.append('_method', 'PUT');
      return api.post('/auth/profile', data, config);
    }
    return api.put('/auth/profile', data, config);
  },
  changePassword: (data) => api.put('/auth/password', data),
  uploadDocument: (formData) => api.post('/auth/upload-document', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteDocument: (id) => api.delete(`/auth/documents/${id}`),
};

// Formations
export const formationsAPI = {
  getAll: (params = {}) => api.get('/formations', { params }),
  getById: (id) => api.get(`/formations/${id}`),
  create: (data) => api.post('/formations', data),
  update: (id, data) => api.put(`/formations/${id}`, data),
  delete: (id) => api.delete(`/formations/${id}`),
  getCategories: () => api.get('/formations/categories'),
  getFeatured: () => api.get('/formations/featured'),
};

// Salles
export const sallesAPI = {
  getAll: () => api.get('/salles'),
  getById: (id) => api.get(`/salles/${id}`),
  create: (data) => api.post('/salles', data),
  update: (id, data) => api.put(`/salles/${id}`, data),
  delete: (id) => api.delete(`/salles/${id}`),
  checkAvailability: (id, params) => api.get(`/salles/${id}/disponibilite`, { params }),
};

// Horaires
export const horairesAPI = {
  getAll: (params = {}) => api.get('/horaires', { params }),
  getById: (id) => api.get(`/horaires/${id}`),
  create: (data) => api.post('/horaires', data),
  update: (id, data) => api.put(`/horaires/${id}`, data),
  delete: (id) => api.delete(`/horaires/${id}`),
  getByFormation: (fId) => api.get(`/formations/${fId}/horaires`),
};

// Inscriptions
export const inscriptionsAPI = {
  getAll: (params) => api.get('/inscriptions', { params }),
  getById: (id) => api.get(`/inscriptions/${id}`),
  create: (data) => api.post('/inscriptions', data),
  update: (id, data) => api.put(`/inscriptions/${id}`, data),
  delete: (id) => api.delete(`/inscriptions/${id}`),
  getMy: (params) => api.get('/inscriptions', { params }),
  getMine: function (params) { return this.getMy(params); },
  updateStatus: (id, status) => api.put(`/inscriptions/${id}/status`, { status }),
  uploadCertificat: (id, file) => {
    const formData = new FormData();
    formData.append('certificat', file);
    return api.post(`/inscriptions/${id}/certificat`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
};

// Paiements
export const paiementsAPI = {
  getAll: (params) => api.get('/paiements', { params }),
  getById: (id) => api.get(`/paiements/${id}`),
  create: (data) => api.post('/paiements', data),
  getMy: (params) => api.get('/paiements', { params }),
  getMine: function (params) { return this.getMy(params); },
  getByInscription: (iId) => api.get(`/inscriptions/${iId}/paiements`),
  updateStatus: (id, status) => api.patch(`/paiements/${id}/status`, { status }),
};

// Certificats
export const certificatsAPI = {
  getAll: (params) => api.get('/certificats', { params }),
  getById: (id) => api.get(`/certificats/${id}`),
  create: (inscriptionId) => api.post('/certificats', { inscription_id: inscriptionId }),
  getMy: (params) => api.get('/certificats', { params }),
  getMine: function (params) { return this.getMy(params); },
  download: (id) => api.get(`/certificats/${id}/download`, { responseType: 'blob' }),
  verify: (numero) => api.get(`/certificats/verify/${numero}`),
};

// Recommandations
export const recommandationsAPI = {
  getQuestions: async () => {
    const response = await api.get('/recommandations/questionnaire');
    if (response.data.data) {
      return { data: { questions: response.data.data } };
    }
    return { data: { questions: response.data } };
  },
  submit: async (reponses) => {
    const response = await api.post('/recommandations/submit', { reponses });
    // L'API retourne { success, data: { recommandation, formations, analyse } }
    if (response.data.data?.formations) {
      return { data: { recommandations: response.data.data.formations } };
    }
    return { data: { recommandations: response.data.data || response.data } };
  },
  getHistory: () => api.get('/recommandations/history'),
  getMy: function () { return this.getHistory(); },
  getLatest: () => api.get('/recommandations/latest'),
  quickRecommend: () => api.get('/recommandations/quick'),
};

// Users (Admin)
export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  toggleActive: (id) => api.patch(`/users/${id}/toggle-active`),
};

// Formateurs
export const formateursAPI = {
  getAll: (params) => api.get('/formateurs', { params }),
  getById: (id) => api.get(`/formateurs/${id}`),
  getFormations: (id) => api.get(`/formateurs/${id}/formations`),
  getMyFormations: () => api.get('/formateurs/my-formations'),
  getDisponibilite: (id) => api.get(`/formateurs/${id}/disponibilite`),
  getParticipants: (formationId) => api.get(`/formateurs/formations/${formationId}/participants`),
};

// Dashboard
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getAdminStats: () => api.get('/dashboard/admin'),
  getFormateurStats: () => api.get('/dashboard/formateur'),
  getUserStats: () => api.get('/dashboard/user'),
  getPublicStats: () => api.get('/dashboard/public'),
};

export default api;
