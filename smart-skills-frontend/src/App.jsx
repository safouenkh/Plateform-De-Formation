import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import React from 'react';

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-md">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Une erreur est survenue</h1>
            <p className="text-gray-600 mb-4">{this.state.error?.message || 'Erreur inconnue'}</p>
            <button 
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Réinitialiser et recharger
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Pages publiques
import Home from './pages/Home';
import Formations from './pages/Formations';
import FormationDetail from './pages/FormationDetail';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import LoginEtudiant from './pages/auth/LoginEtudiant';
import LoginFormateur from './pages/auth/LoginFormateur';
import RegisterEtudiant from './pages/auth/RegisterEtudiant';
import RegisterFormateur from './pages/auth/RegisterFormateur';

// Pages utilisateur
import UserDashboard from './pages/user/Dashboard';
import UserInscriptions from './pages/user/Inscriptions';
import UserCertificats from './pages/user/Certificats';
import UserProfile from './pages/user/Profile';
import Questionnaire from './pages/user/Questionnaire';

// Pages formateur
import FormateurDashboard from './pages/formateur/Dashboard';
import FormateurFormations from './pages/formateur/Formations';
import FormateurParticipants from './pages/formateur/Participants';

// Pages admin
import AdminDashboard from './pages/admin/Dashboard';
import AdminFormations from './pages/admin/Formations';
import AdminFormationForm from './pages/admin/FormationForm';
import AdminUsers from './pages/admin/Users';
import AdminSalles from './pages/admin/Salles';
import AdminHoraires from './pages/admin/Horaires';
import AdminInscriptions from './pages/admin/Inscriptions';
import AdminPaiements from './pages/admin/Paiements';

// Protected Route Component
const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, loading, hasRole } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !hasRole(roles)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Guest Route Component
const GuestRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function AppRoutes() {
  const { user, isAuthenticated } = useAuth();

  // Redirection dashboard selon le rôle
  const getDashboardRedirect = () => {
    if (!isAuthenticated || !user) return '/login';
    switch (user.role) {
      case 'admin':
        return '/admin';
      case 'formateur':
        return '/formateur';
      default:
        return '/user';
    }
  };

  return (
    <Routes>
      {/* Routes publiques */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="formations" element={<Formations />} />
        <Route path="formations/:id" element={<FormationDetail />} />
      </Route>

      {/* Routes d'authentification */}
      <Route path="/" element={<AuthLayout />}>
        {/* Pages de choix (anciennes pages qui redirigent maintenant) */}
        <Route path="login" element={
          <GuestRoute><Login /></GuestRoute>
        } />
        <Route path="register" element={
          <GuestRoute><Register /></GuestRoute>
        } />
        
        {/* Connexion séparée */}
        <Route path="login/etudiant" element={
          <GuestRoute><LoginEtudiant /></GuestRoute>
        } />
        <Route path="login/formateur" element={
          <GuestRoute><LoginFormateur /></GuestRoute>
        } />
        
        {/* Inscription séparée */}
        <Route path="register/etudiant" element={
          <GuestRoute><RegisterEtudiant /></GuestRoute>
        } />
        <Route path="register/formateur" element={
          <GuestRoute><RegisterFormateur /></GuestRoute>
        } />
        
        <Route path="forgot-password" element={
          <GuestRoute><ForgotPassword /></GuestRoute>
        } />
      </Route>

      {/* Dashboard redirect */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Navigate to={getDashboardRedirect()} replace />
        </ProtectedRoute>
      } />

      {/* Routes Utilisateur */}
      <Route path="/user" element={
        <ProtectedRoute roles={['utilisateur']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<UserDashboard />} />
        <Route path="inscriptions" element={<UserInscriptions />} />
        <Route path="certificats" element={<UserCertificats />} />
        <Route path="profile" element={<UserProfile />} />
        <Route path="questionnaire" element={<Questionnaire />} />
      </Route>

      {/* Routes Formateur */}
      <Route path="/formateur" element={
        <ProtectedRoute roles={['formateur']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<FormateurDashboard />} />
        <Route path="formations" element={<FormateurFormations />} />
        <Route path="participants" element={<FormateurParticipants />} />
        <Route path="profile" element={<UserProfile />} />
      </Route>

      {/* Routes Admin */}
      <Route path="/admin" element={
        <ProtectedRoute roles={['admin']}>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="formations" element={<AdminFormations />} />
        <Route path="formations/new" element={<AdminFormationForm />} />
        <Route path="formations/:id/edit" element={<AdminFormationForm />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="salles" element={<AdminSalles />} />
        <Route path="horaires" element={<AdminHoraires />} />
        <Route path="inscriptions" element={<AdminInscriptions />} />
        <Route path="paiements" element={<AdminPaiements />} />
        <Route path="profile" element={<UserProfile />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-6xl font-bold text-secondary-300">404</h1>
            <p className="text-xl text-secondary-600 mt-4">Page non trouvée</p>
            <a href="/" className="btn btn-primary mt-6 inline-block">
              Retour à l'accueil
            </a>
          </div>
        </div>
      } />
    </Routes>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#f8fafc',
            },
            success: {
              iconTheme: {
                primary: '#22c55e',
                secondary: '#f8fafc',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#f8fafc',
              },
            },
          }}
        />
      </Router>
    </AuthProvider>
  </ErrorBoundary>
  );
}

export default App;
