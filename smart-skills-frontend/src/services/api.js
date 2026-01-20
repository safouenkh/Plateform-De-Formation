import axios from 'axios';
import * as mockData from './mockData';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 5000,
});

// Intercepteur pour ajouter le token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && !token.startsWith('mock-token')) {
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

// Helper pour simuler un délai
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));
const getCurrentUser = () => {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
};

// Auth
export const authAPI = {
  login: async (data) => {
    try { 
      const response = await api.post('/auth/login', data);
      console.log('Login API response:', response.data);
      // Normaliser la réponse (l'API retourne { success, data: { user, token } })
      if (response.data.data) {
        return { data: response.data.data };
      }
      return response;
    }
    catch (e) {
      console.error('Login API error:', e);
      // Si c'est une erreur de l'API (401, 422, etc.), propager l'erreur
      if (e.response && e.response.status) {
        throw e;
      }
      // Sinon (erreur réseau), essayer le mode démo
      await delay();
      const user = mockData.users.find(u => u.email === data.email);
      if (user && data.password === 'password123') return { data: { user, token: 'mock-token-' + Date.now() } };
      throw { response: { data: { message: 'Email ou mot de passe incorrect' } } };
    }
  },
  register: async (data) => {
    try { 
      console.log('Register API call with data:', data);
      const response = await api.post('/auth/register', data);
      console.log('Register API response:', response.data);
      // Normaliser la réponse (l'API retourne { success, data: { user, token } })
      if (response.data.data) {
        return { data: response.data.data };
      }
      return response;
    }
    catch (e) {
      console.error('Register API error:', e);
      // Si c'est une erreur de l'API (validation, email existe, etc.), propager l'erreur
      if (e.response && e.response.status) {
        throw e;
      }
      // Sinon (erreur réseau), utiliser le mode mock
      await delay();
      const newUser = { id: Date.now(), ...data, role: data.role || 'utilisateur', is_active: true, created_at: new Date().toISOString() };
      return { data: { user: newUser, token: 'mock-token-' + Date.now() } };
    }
  },
  logout: async () => { try { return await api.post('/auth/logout'); } catch (e) { return { data: { message: 'Déconnecté' } }; } },
  me: async () => { 
    try { 
      const response = await api.get('/auth/user');
      console.log('Me API response:', response.data);
      // L'API retourne { success, message, data: user }
      // On normalise en { data: { user: ... } }
      if (response.data.data) {
        return { data: { user: response.data.data } };
      }
      return response;
    } catch (e) { 
      console.error('Me API error:', e);
      const u = getCurrentUser(); 
      if (u) return { data: { user: u } }; 
      throw e; 
    } 
  },
  updateProfile: async (data) => { try { return await api.put('/auth/profile', data); } catch (e) { await delay(); return { data: { user: { ...getCurrentUser(), ...data } } }; } },
  changePassword: async (data) => { try { return await api.put('/auth/password', data); } catch (e) { await delay(); return { data: { message: 'Mot de passe mis à jour' } }; } },
};

// Formations
export const formationsAPI = {
  getAll: async (params = {}) => {
    try { return await api.get('/formations', { params }); }
    catch (e) {
      await delay();
      let data = [...mockData.formations];
      if (params.categorie) data = data.filter(f => f.categorie === params.categorie);
      if (params.niveau) data = data.filter(f => f.niveau === params.niveau);
      if (params.search) { const s = params.search.toLowerCase(); data = data.filter(f => f.titre.toLowerCase().includes(s) || f.description.toLowerCase().includes(s)); }
      return { data: { data } };
    }
  },
  getById: async (id) => {
    try { return await api.get(`/formations/${id}`); }
    catch (e) {
      await delay();
      const f = mockData.formations.find(f => f.id === parseInt(id));
      if (f) return { data: { data: { ...f, horaires: mockData.horaires.filter(h => h.formation_id === f.id), formateur: mockData.formateurs[0] } } };
      throw { response: { data: { message: 'Formation non trouvée' } } };
    }
  },
  create: async (data) => { try { return await api.post('/formations', data); } catch (e) { await delay(); const n = { id: Date.now(), ...data, places_disponibles: data.places_max, is_active: true }; mockData.formations.push(n); return { data: { data: n } }; } },
  update: async (id, data) => { try { return await api.put(`/formations/${id}`, data); } catch (e) { await delay(); const i = mockData.formations.findIndex(f => f.id === parseInt(id)); if (i !== -1) { mockData.formations[i] = { ...mockData.formations[i], ...data }; return { data: { data: mockData.formations[i] } }; } throw { response: { data: { message: 'Non trouvée' } } }; } },
  delete: async (id) => { try { return await api.delete(`/formations/${id}`); } catch (e) { await delay(); const i = mockData.formations.findIndex(f => f.id === parseInt(id)); if (i !== -1) { mockData.formations.splice(i, 1); return { data: { message: 'Supprimée' } }; } throw { response: { data: { message: 'Non trouvée' } } }; } },
  getCategories: async () => { try { return await api.get('/formations/categories'); } catch (e) { await delay(); return { data: { data: [...new Set(mockData.formations.map(f => f.categorie))] } }; } },
  getFeatured: async () => { try { return await api.get('/formations/featured'); } catch (e) { await delay(); return { data: { data: mockData.formations.filter(f => f.is_featured) } }; } },
};

// Salles
export const sallesAPI = {
  getAll: async () => { try { return await api.get('/salles'); } catch (e) { await delay(); return { data: { data: mockData.salles } }; } },
  getById: async (id) => { try { return await api.get(`/salles/${id}`); } catch (e) { await delay(); return { data: { data: mockData.salles.find(s => s.id === parseInt(id)) } }; } },
  create: async (data) => { try { return await api.post('/salles', data); } catch (e) { await delay(); const n = { id: Date.now(), ...data, is_active: true }; mockData.salles.push(n); return { data: { data: n } }; } },
  update: async (id, data) => { try { return await api.put(`/salles/${id}`, data); } catch (e) { await delay(); const i = mockData.salles.findIndex(s => s.id === parseInt(id)); if (i !== -1) { mockData.salles[i] = { ...mockData.salles[i], ...data }; return { data: { data: mockData.salles[i] } }; } throw { response: { data: { message: 'Non trouvée' } } }; } },
  delete: async (id) => { try { return await api.delete(`/salles/${id}`); } catch (e) { await delay(); const i = mockData.salles.findIndex(s => s.id === parseInt(id)); if (i !== -1) { mockData.salles.splice(i, 1); return { data: { message: 'Supprimée' } }; } throw { response: { data: { message: 'Non trouvée' } } }; } },
  checkAvailability: async (id, params) => { try { return await api.get(`/salles/${id}/disponibilite`, { params }); } catch (e) { await delay(); return { data: { available: true } }; } },
};

// Horaires
export const horairesAPI = {
  getAll: async (params = {}) => { try { return await api.get('/horaires', { params }); } catch (e) { await delay(); let d = [...mockData.horaires]; if (params.formation_id) d = d.filter(h => h.formation_id === parseInt(params.formation_id)); return { data: { data: d } }; } },
  getById: async (id) => { try { return await api.get(`/horaires/${id}`); } catch (e) { await delay(); return { data: { data: mockData.horaires.find(h => h.id === parseInt(id)) } }; } },
  create: async (data) => { try { return await api.post('/horaires', data); } catch (e) { await delay(); const n = { id: Date.now(), ...data, formation: mockData.formations.find(f => f.id === parseInt(data.formation_id)), salle: mockData.salles.find(s => s.id === parseInt(data.salle_id)), formateur: mockData.formateurs.find(f => f.id === parseInt(data.formateur_id)) }; mockData.horaires.push(n); return { data: { data: n } }; } },
  update: async (id, data) => { try { return await api.put(`/horaires/${id}`, data); } catch (e) { await delay(); const i = mockData.horaires.findIndex(h => h.id === parseInt(id)); if (i !== -1) { mockData.horaires[i] = { ...mockData.horaires[i], ...data }; return { data: { data: mockData.horaires[i] } }; } throw { response: { data: { message: 'Non trouvé' } } }; } },
  delete: async (id) => { try { return await api.delete(`/horaires/${id}`); } catch (e) { await delay(); const i = mockData.horaires.findIndex(h => h.id === parseInt(id)); if (i !== -1) { mockData.horaires.splice(i, 1); return { data: { message: 'Supprimé' } }; } throw { response: { data: { message: 'Non trouvé' } } }; } },
  getByFormation: async (fId) => { try { return await api.get(`/formations/${fId}/horaires`); } catch (e) { await delay(); return { data: { data: mockData.horaires.filter(h => h.formation_id === parseInt(fId)) } }; } },
};

// Inscriptions
export const inscriptionsAPI = {
  getAll: async (params) => { try { return await api.get('/inscriptions', { params }); } catch (e) { await delay(); return { data: { data: mockData.inscriptions } }; } },
  getById: async (id) => { try { return await api.get(`/inscriptions/${id}`); } catch (e) { await delay(); return { data: { data: mockData.inscriptions.find(i => i.id === parseInt(id)) } }; } },
  create: async (data) => { try { return await api.post('/inscriptions', data); } catch (e) { await delay(); const u = getCurrentUser(); const f = mockData.formations.find(x => x.id === parseInt(data.formation_id)); const n = { id: Date.now(), user_id: u?.id, formation_id: parseInt(data.formation_id), date_inscription: new Date().toISOString(), status: 'en_attente', user: u, formation: f, paiement: null }; mockData.inscriptions.push(n); return { data: { data: n } }; } },
  update: async (id, data) => { try { return await api.put(`/inscriptions/${id}`, data); } catch (e) { await delay(); const i = mockData.inscriptions.findIndex(x => x.id === parseInt(id)); if (i !== -1) { mockData.inscriptions[i] = { ...mockData.inscriptions[i], ...data }; return { data: { data: mockData.inscriptions[i] } }; } throw { response: { data: { message: 'Non trouvée' } } }; } },
  delete: async (id) => { try { return await api.delete(`/inscriptions/${id}`); } catch (e) { await delay(); const i = mockData.inscriptions.findIndex(x => x.id === parseInt(id)); if (i !== -1) { mockData.inscriptions.splice(i, 1); return { data: { message: 'Annulée' } }; } throw { response: { data: { message: 'Non trouvée' } } }; } },
  getMy: async () => { try { return await api.get('/my-inscriptions'); } catch (e) { await delay(); const u = getCurrentUser(); return { data: { data: mockData.inscriptions.filter(i => i.user_id === u?.id) } }; } },
  getMine: async () => { try { return await api.get('/my-inscriptions'); } catch (e) { await delay(); const u = getCurrentUser(); return { data: { data: mockData.inscriptions.filter(i => i.user_id === u?.id) } }; } },
  updateStatus: async (id, status) => { try { return await api.patch(`/inscriptions/${id}/status`, { status }); } catch (e) { await delay(); const i = mockData.inscriptions.findIndex(x => x.id === parseInt(id)); if (i !== -1) { mockData.inscriptions[i].status = status; return { data: { data: mockData.inscriptions[i] } }; } throw { response: { data: { message: 'Non trouvée' } } }; } },
};

// Paiements
export const paiementsAPI = {
  getAll: async (params) => { try { return await api.get('/paiements', { params }); } catch (e) { await delay(); return { data: { data: mockData.paiements } }; } },
  getById: async (id) => { try { return await api.get(`/paiements/${id}`); } catch (e) { await delay(); return { data: { data: mockData.paiements.find(p => p.id === parseInt(id)) } }; } },
  create: async (data) => { try { return await api.post('/paiements', data); } catch (e) { await delay(); const ins = mockData.inscriptions.find(i => i.id === parseInt(data.inscription_id)); const n = { id: Date.now(), inscription_id: parseInt(data.inscription_id), montant: data.montant, methode: data.methode, status: 'complete', reference: 'PAY-' + Date.now(), date_paiement: new Date().toISOString(), inscription: ins }; mockData.paiements.push(n); if (ins) { ins.status = 'confirmee'; ins.paiement = n; } return { data: { data: n } }; } },
  getMy: async () => { try { return await api.get('/my-paiements'); } catch (e) { await delay(); const u = getCurrentUser(); return { data: { data: mockData.paiements.filter(p => mockData.inscriptions.find(i => i.id === p.inscription_id)?.user_id === u?.id) } }; } },
  getMine: async () => { try { return await api.get('/my-paiements'); } catch (e) { await delay(); const u = getCurrentUser(); return { data: { data: mockData.paiements.filter(p => mockData.inscriptions.find(i => i.id === p.inscription_id)?.user_id === u?.id) } }; } },
  getByInscription: async (iId) => { try { return await api.get(`/inscriptions/${iId}/paiements`); } catch (e) { await delay(); return { data: { data: mockData.paiements.filter(p => p.inscription_id === parseInt(iId)) } }; } },
  updateStatus: async (id, status) => { try { return await api.patch(`/paiements/${id}/status`, { status }); } catch (e) { await delay(); const i = mockData.paiements.findIndex(p => p.id === parseInt(id)); if (i !== -1) { mockData.paiements[i].status = status; return { data: { data: mockData.paiements[i] } }; } throw { response: { data: { message: 'Non trouvé' } } }; } },
};

// Certificats
export const certificatsAPI = {
  getAll: async (params) => { try { return await api.get('/certificats', { params }); } catch (e) { await delay(); return { data: { data: mockData.certificats } }; } },
  getById: async (id) => { try { return await api.get(`/certificats/${id}`); } catch (e) { await delay(); return { data: { data: mockData.certificats.find(c => c.id === parseInt(id)) } }; } },
  create: async (inscriptionId) => { try { return await api.post('/certificats', { inscription_id: inscriptionId }); } catch (e) { await delay(); const ins = mockData.inscriptions.find(i => i.id === parseInt(inscriptionId)); const n = { id: Date.now(), user_id: ins?.user_id, formation_id: ins?.formation_id, inscription_id: parseInt(inscriptionId), numero: 'CERT-' + Date.now(), date_emission: new Date().toISOString(), user: ins?.user, formation: ins?.formation }; mockData.certificats.push(n); return { data: { data: n } }; } },
  getMy: async () => { try { return await api.get('/my-certificats'); } catch (e) { await delay(); const u = getCurrentUser(); return { data: { data: mockData.certificats.filter(c => c.user_id === u?.id) } }; } },
  getMine: async () => { try { return await api.get('/my-certificats'); } catch (e) { await delay(); const u = getCurrentUser(); return { data: { data: mockData.certificats.filter(c => c.user_id === u?.id) } }; } },
  download: async (id) => { try { return await api.get(`/certificats/${id}/download`, { responseType: 'blob' }); } catch (e) { await delay(); return { data: new Blob(['Certificat PDF'], { type: 'application/pdf' }) }; } },
  verify: async (numero) => { try { return await api.get(`/certificats/verify/${numero}`); } catch (e) { await delay(); const c = mockData.certificats.find(x => x.numero === numero); return { data: { valid: !!c, certificat: c } }; } },
};

// Recommandations
export const recommandationsAPI = {
  getQuestions: async () => { 
    try { 
      const response = await api.get('/recommandations/questionnaire');
      // Normaliser la réponse
      if (response.data.data) {
        return { data: { questions: response.data.data } };
      }
      return { data: { questions: response.data } };
    } catch (e) { 
      console.error('Error loading questions:', e);
      await delay(); 
      return { data: { questions: [] } }; 
    } 
  },
  submit: async (reponses) => { 
    try { 
      const response = await api.post('/recommandations/submit', { reponses });
      // Normaliser la réponse
      if (response.data.data) {
        return { data: { recommandations: response.data.data.recommandations || response.data.data } };
      }
      return { data: { recommandations: response.data.recommandations || response.data } };
    } catch (e) { 
      console.error('Error submitting questionnaire:', e);
      await delay(); 
      const recs = []; 
      const u = getCurrentUser(); 
      // Fallback mock recommendations
      const niveau = reponses[1] || reponses.niveau;
      const domaines = reponses[2] || reponses.interets || [];
      
      if (niveau === 'debutant' || niveau === 'notion') { 
        const h = mockData.formations.find(f => f.categorie === 'HTML/CSS'); 
        if (h) recs.push({ id: Date.now(), user_id: u?.id, formation_id: h.id, score: 95, raison: 'Parfait pour débuter', formation: h, titre: h.titre }); 
      } 
      if (Array.isArray(domaines) && domaines.includes('frontend')) { 
        const r = mockData.formations.find(f => f.categorie === 'React'); 
        if (r) recs.push({ id: Date.now() + 1, user_id: u?.id, formation_id: r.id, score: 90, raison: 'Framework frontend populaire', formation: r, titre: r.titre }); 
      } 
      if (Array.isArray(domaines) && domaines.includes('backend')) { 
        const l = mockData.formations.find(f => f.categorie === 'Laravel'); 
        if (l) recs.push({ id: Date.now() + 2, user_id: u?.id, formation_id: l.id, score: 88, raison: 'Framework backend robuste', formation: l, titre: l.titre }); 
      } 
      const js = mockData.formations.find(f => f.categorie === 'JavaScript'); 
      if (js && recs.length < 3) recs.push({ id: Date.now() + 3, user_id: u?.id, formation_id: js.id, score: 85, raison: 'Essentiel pour le web', formation: js, titre: js.titre }); 
      
      return { data: { recommandations: recs } }; 
    } 
  },
  getHistory: async () => { 
    try { 
      return await api.get('/recommandations/history'); 
    } catch (e) { 
      await delay(); 
      const u = getCurrentUser(); 
      return { data: { data: mockData.recommandations?.filter(r => r.user_id === u?.id) || [] } }; 
    } 
  },
  getLatest: async () => { 
    try { 
      return await api.get('/recommandations/latest'); 
    } catch (e) { 
      await delay(); 
      const u = getCurrentUser(); 
      return { data: { data: mockData.recommandations?.filter(r => r.user_id === u?.id).slice(0, 5) || [] } }; 
    } 
  },
  quickRecommend: async () => { 
    try { 
      return await api.get('/recommandations/quick'); 
    } catch (e) { 
      await delay(); 
      return { data: { data: mockData.formations?.slice(0, 3) || [] } }; 
    } 
  },
};

// Users (Admin)
export const usersAPI = {
  getAll: async (params) => { try { return await api.get('/users', { params }); } catch (e) { await delay(); return { data: { data: mockData.users } }; } },
  getById: async (id) => { try { return await api.get(`/users/${id}`); } catch (e) { await delay(); return { data: { data: mockData.users.find(u => u.id === parseInt(id)) } }; } },
  create: async (data) => { try { return await api.post('/users', data); } catch (e) { await delay(); const n = { id: Date.now(), ...data, is_active: true, created_at: new Date().toISOString() }; mockData.users.push(n); return { data: { data: n } }; } },
  update: async (id, data) => { try { return await api.put(`/users/${id}`, data); } catch (e) { await delay(); const i = mockData.users.findIndex(u => u.id === parseInt(id)); if (i !== -1) { mockData.users[i] = { ...mockData.users[i], ...data }; return { data: { data: mockData.users[i] } }; } throw { response: { data: { message: 'Non trouvé' } } }; } },
  delete: async (id) => { try { return await api.delete(`/users/${id}`); } catch (e) { await delay(); const i = mockData.users.findIndex(u => u.id === parseInt(id)); if (i !== -1) { mockData.users.splice(i, 1); return { data: { message: 'Supprimé' } }; } throw { response: { data: { message: 'Non trouvé' } } }; } },
  toggleActive: async (id) => { try { return await api.patch(`/users/${id}/toggle-active`); } catch (e) { await delay(); const i = mockData.users.findIndex(u => u.id === parseInt(id)); if (i !== -1) { mockData.users[i].is_active = !mockData.users[i].is_active; return { data: { data: mockData.users[i] } }; } throw { response: { data: { message: 'Non trouvé' } } }; } },
};

// Formateurs
export const formateursAPI = {
  getAll: async (params) => { try { return await api.get('/formateurs', { params }); } catch (e) { await delay(); return { data: { data: mockData.formateurs } }; } },
  getById: async (id) => { try { return await api.get(`/formateurs/${id}`); } catch (e) { await delay(); return { data: { data: mockData.formateurs.find(f => f.id === parseInt(id)) } }; } },
  getFormations: async (id) => { try { return await api.get(`/formateurs/${id}/formations`); } catch (e) { await delay(); return { data: { data: mockData.formations.slice(0, 4).map(f => ({ ...f, horaires: mockData.horaires.filter(h => h.formation_id === f.id) })) } }; } },
  getMyFormations: async () => { try { return await api.get('/formateurs/my-formations'); } catch (e) { await delay(); return { data: { data: mockData.formations.slice(0, 4).map(f => ({ ...f, horaires: mockData.horaires.filter(h => h.formation_id === f.id) })) } }; } },
  getDisponibilite: async (id) => { try { return await api.get(`/formateurs/${id}/disponibilite`); } catch (e) { await delay(); return { data: { data: [] } }; } },
  getParticipants: async (formationId) => { try { return await api.get(`/formateurs/formations/${formationId}/participants`); } catch (e) { await delay(); return { data: { data: mockData.inscriptions.filter(i => i.formation_id === parseInt(formationId)).map(i => ({ ...i, user: mockData.users.find(u => u.id === i.user_id), hasCertificat: mockData.certificats.some(c => c.inscription_id === i.id) })) } }; } },
};

// Dashboard
export const dashboardAPI = {
  getStats: async () => { try { return await api.get('/dashboard/stats'); } catch (e) { await delay(); return { data: mockData.adminStats }; } },
  getAdminStats: async () => { try { return await api.get('/dashboard/admin'); } catch (e) { await delay(); return { data: mockData.adminStats }; } },
  getFormateurStats: async () => { try { return await api.get('/dashboard/formateur'); } catch (e) { await delay(); return { data: mockData.formateurStats }; } },
  getUserStats: async () => { try { return await api.get('/dashboard/user'); } catch (e) { await delay(); const u = getCurrentUser(); const ui = mockData.inscriptions.filter(i => i.user_id === u?.id); return { data: { inscriptionsActives: ui.filter(i => ['confirmee', 'en_attente'].includes(i.status)).length, formationsTerminees: ui.filter(i => i.status === 'terminee').length, certificats: mockData.certificats.filter(c => c.user_id === u?.id).length, prochainCours: mockData.horaires[0] } }; } },
};

export default api;
