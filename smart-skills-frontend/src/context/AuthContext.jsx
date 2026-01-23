import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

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

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');

      // Si pas de token ou pas d'utilisateur sauvegardé, terminer
      if (!token || !savedUser) {
        setLoading(false);
        return;
      }

      // Parser l'utilisateur sauvegardé
      let parsedUser;
      try {
        parsedUser = JSON.parse(savedUser);
      } catch (e) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setLoading(false);
        return;
      }

      // Mode API - essayer de valider le token
      try {
        const response = await authAPI.me();
        setUser(response.data.user);
        setIsAuthenticated(true);
        setLoading(false);
      } catch (error) {
        // Si l'API échoue (token invalide ou expiré), nettoyer et déconnecter
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setIsAuthenticated(false);
        setLoading(false);
      }
    } catch (error) {
      console.error('AuthContext: checkAuth unexpected error', error);
      // En cas d'erreur inattendue, nettoyer tout
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authAPI.login({ email, password });
      const { user, token } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      setUser(user);
      setIsAuthenticated(true);

      toast.success(`Bienvenue ${user.prenom} !`);
      return { success: true, user };
    } catch (error) {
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

      setUser(user);
      setIsAuthenticated(true);

      toast.success('Inscription réussie ! Bienvenue sur Smart Skills.');
      return { success: true, user };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de l\'inscription';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      // Ignorer les erreurs de logout
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      setIsAuthenticated(false);
      toast.success('Déconnexion réussie');
    }
  };

  const updateProfile = async (data) => {
    try {
      const response = await authAPI.updateProfile(data);
      const updatedUser = response.data.data;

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

  const isAdmin = useCallback(() => user?.role === 'admin', [user]);
  const isFormateur = useCallback(() => user?.role === 'formateur', [user]);
  const isUtilisateur = useCallback(() => user?.role === 'utilisateur', [user]);

  const hasRole = useCallback((roles) => {
    if (!user) return false;
    if (typeof roles === 'string') return user.role === roles;
    return roles.includes(user.role);
  }, [user]);

  const value = useMemo(() => ({
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    isAdmin,
    isFormateur,
    isUtilisateur,
    hasRole,
    checkAuth,
  }), [user, loading, isAuthenticated, login, register, logout, updateProfile, isAdmin, isFormateur, isUtilisateur, hasRole, checkAuth]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
