import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

// Mode démo - utilisateurs de test
const DEMO_USERS = {
  'admin@smartskills.com': {
    id: 1,
    nom: 'Admin',
    prenom: 'Super',
    email: 'admin@smartskills.com',
    role: 'admin',
    telephone: '0600000001',
    is_active: true
  },
  'formateur@smartskills.com': {
    id: 2,
    nom: 'Dupont',
    prenom: 'Jean',
    email: 'formateur@smartskills.com',
    role: 'formateur',
    telephone: '0600000002',
    is_active: true
  },
  'user@smartskills.com': {
    id: 3,
    nom: 'Leroy',
    prenom: 'Marie',
    email: 'user@smartskills.com',
    role: 'utilisateur',
    telephone: '0600000003',
    is_active: true
  }
};

const DEMO_PASSWORD = 'password123';

// Récupérer les utilisateurs inscrits en mode démo depuis localStorage
const getRegisteredDemoUsers = () => {
  try {
    const users = localStorage.getItem('demoRegisteredUsers');
    return users ? JSON.parse(users) : {};
  } catch {
    return {};
  }
};

// Sauvegarder un utilisateur inscrit en mode démo
const saveRegisteredDemoUser = (email, userData, password) => {
  const users = getRegisteredDemoUsers();
  users[email.toLowerCase()] = { ...userData, password };
  localStorage.setItem('demoRegisteredUsers', JSON.stringify(users));
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    console.log('AuthContext: checkAuth started');
    try {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      const demoMode = localStorage.getItem('demoMode');

      console.log('AuthContext: token=', token ? 'exists' : 'null', 'savedUser=', savedUser ? 'exists' : 'null');

      // Si pas de token ou pas d'utilisateur sauvegardé, terminer
      if (!token || !savedUser) {
        console.log('AuthContext: No token or user, finishing');
        setLoading(false);
        return;
      }

      // Parser l'utilisateur sauvegardé
      let parsedUser;
      try {
        parsedUser = JSON.parse(savedUser);
      } catch (e) {
        console.log('AuthContext: Invalid savedUser JSON, clearing');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('demoMode');
        setLoading(false);
        return;
      }

      if (demoMode === 'true') {
        // Mode démo
        console.log('AuthContext: Demo mode');
        setUser(parsedUser);
        setIsAuthenticated(true);
        setIsDemoMode(true);
        setLoading(false);
        return;
      }

      // Mode API - essayer de valider le token
      try {
        console.log('AuthContext: Calling API me()');
        const response = await authAPI.me();
        console.log('AuthContext: API me() success', response.data);
        setUser(response.data.user);
        setIsAuthenticated(true);
        setLoading(false);
      } catch (error) {
        console.log('AuthContext: API me() failed', error);
        // Si l'API échoue, vérifier si c'est un utilisateur démo connu
        if (DEMO_USERS[parsedUser.email]) {
          setUser(parsedUser);
          setIsAuthenticated(true);
          setIsDemoMode(true);
        } else {
          // Sinon, nettoyer et déconnecter
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
          setIsAuthenticated(false);
        }
        setLoading(false);
      }
    } catch (error) {
      console.error('AuthContext: checkAuth unexpected error', error);
      // En cas d'erreur inattendue, nettoyer tout
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('demoMode');
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    // D'abord essayer l'API
    try {
      const response = await authAPI.login({ email, password });
      const { user, token } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.removeItem('demoMode');
      
      setUser(user);
      setIsAuthenticated(true);
      setIsDemoMode(false);
      
      toast.success(`Bienvenue ${user.prenom} !`);
      return { success: true, user };
    } catch (error) {
      // Si l'API échoue, essayer le mode démo
      const emailLower = email.toLowerCase();
      const demoUser = DEMO_USERS[emailLower];
      const registeredUsers = getRegisteredDemoUsers();
      const registeredUser = registeredUsers[emailLower];
      
      // Vérifier d'abord les utilisateurs prédéfinis
      if (demoUser && password === DEMO_PASSWORD) {
        localStorage.setItem('token', 'demo-token-' + Date.now());
        localStorage.setItem('user', JSON.stringify(demoUser));
        localStorage.setItem('demoMode', 'true');
        
        setUser(demoUser);
        setIsAuthenticated(true);
        setIsDemoMode(true);
        
        toast.success(`Bienvenue ${demoUser.prenom} ! (Mode démo)`);
        return { success: true, user: demoUser };
      }
      
      // Vérifier ensuite les utilisateurs inscrits en mode démo
      if (registeredUser && registeredUser.password === password) {
        const { password: _, ...userWithoutPassword } = registeredUser;
        localStorage.setItem('token', 'demo-token-' + Date.now());
        localStorage.setItem('user', JSON.stringify(userWithoutPassword));
        localStorage.setItem('demoMode', 'true');
        
        setUser(userWithoutPassword);
        setIsAuthenticated(true);
        setIsDemoMode(true);
        
        toast.success(`Bienvenue ${userWithoutPassword.prenom} ! (Mode démo)`);
        return { success: true, user: userWithoutPassword };
      }
      
      const message = error.response?.data?.message || 'Email ou mot de passe incorrect';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      const { user, token } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.removeItem('demoMode');
      
      setUser(user);
      setIsAuthenticated(true);
      setIsDemoMode(false);
      
      toast.success('Inscription réussie ! Bienvenue sur Smart Skills.');
      return { success: true, user };
    } catch (error) {
      // Mode démo pour inscription
      // Déterminer le rôle en fonction de userData.role
      const userRole = userData.role || 'utilisateur';
      
      const newDemoUser = {
        id: Date.now(),
        nom: userData.nom,
        prenom: userData.prenom,
        email: userData.email,
        role: userRole,
        telephone: userData.telephone || '',
        is_active: true,
        // Champs spécifiques étudiant
        date_naissance: userData.date_naissance || null,
        ville: userData.ville || '',
        niveau_etude: userData.niveau_etude || '',
        domaine_interet: userData.domaine_interet || '',
        // Champs spécifiques formateur
        specialite: userData.specialite || '',
        experience: userData.experience || '',
        bio: userData.bio || '',
        linkedin: userData.linkedin || '',
        site_web: userData.site_web || '',
        diplomes: userData.diplomes || '',
        tarif_horaire: userData.tarif_horaire || null,
        disponibilite: userData.disponibilite || ''
      };
      
      // Sauvegarder l'utilisateur avec son mot de passe pour la connexion ultérieure
      saveRegisteredDemoUser(userData.email, newDemoUser, userData.password);
      
      localStorage.setItem('token', 'demo-token-' + Date.now());
      localStorage.setItem('user', JSON.stringify(newDemoUser));
      localStorage.setItem('demoMode', 'true');
      
      setUser(newDemoUser);
      setIsAuthenticated(true);
      setIsDemoMode(true);
      
      const roleMessage = userRole === 'formateur' 
        ? 'Inscription formateur réussie ! (Mode démo)' 
        : 'Inscription réussie ! (Mode démo)';
      toast.success(roleMessage);
      return { success: true, user: newDemoUser };
    }
  };

  const logout = async () => {
    try {
      if (!isDemoMode) {
        await authAPI.logout();
      }
    } catch (error) {
      // Ignorer les erreurs de logout
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('demoMode');
      setUser(null);
      setIsAuthenticated(false);
      setIsDemoMode(false);
      toast.success('Déconnexion réussie');
    }
  };

  const updateProfile = async (data) => {
    if (isDemoMode) {
      const updatedUser = { ...user, ...data };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      toast.success('Profil mis à jour (Mode démo)');
      return { success: true, user: updatedUser };
    }

    try {
      const response = await authAPI.updateProfile(data);
      const updatedUser = response.data.user;
      
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      
      toast.success('Profil mis à jour');
      return { success: true, user: updatedUser };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur de mise à jour';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const isAdmin = () => user?.role === 'admin';
  const isFormateur = () => user?.role === 'formateur';
  const isUtilisateur = () => user?.role === 'utilisateur';
  
  const hasRole = (roles) => {
    if (!user) return false;
    if (typeof roles === 'string') return user.role === roles;
    return roles.includes(user.role);
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    isDemoMode,
    login,
    register,
    logout,
    updateProfile,
    isAdmin,
    isFormateur,
    isUtilisateur,
    hasRole,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
