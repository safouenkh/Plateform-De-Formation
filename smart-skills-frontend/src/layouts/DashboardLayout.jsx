import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  FiMenu, FiX, FiHome, FiBook, FiUsers, FiCalendar, 
  FiCreditCard, FiAward, FiSettings, FiLogOut, FiUser,
  FiGrid, FiMapPin, FiClipboard, FiHelpCircle
} from 'react-icons/fi';

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Définition des menus selon le rôle
  const getMenuItems = () => {
    const baseUrl = `/${user?.role === 'utilisateur' ? 'user' : user?.role}`;

    const commonItems = [
      { icon: FiHome, label: 'Tableau de bord', path: baseUrl },
      { icon: FiUser, label: 'Mon profil', path: `${baseUrl}/profile` },
    ];

    switch (user?.role) {
      case 'admin':
        return [
          ...commonItems,
          { icon: FiBook, label: 'Formations', path: '/admin/formations' },
          { icon: FiUsers, label: 'Utilisateurs', path: '/admin/users' },
          { icon: FiMapPin, label: 'Salles', path: '/admin/salles' },
          { icon: FiCalendar, label: 'Horaires', path: '/admin/horaires' },
          { icon: FiClipboard, label: 'Inscriptions', path: '/admin/inscriptions' },
          { icon: FiCreditCard, label: 'Paiements', path: '/admin/paiements' },
        ];
      case 'formateur':
        return [
          ...commonItems,
          { icon: FiBook, label: 'Mes formations', path: '/formateur/formations' },
          { icon: FiUsers, label: 'Participants', path: '/formateur/participants' },
        ];
      default: // utilisateur
        return [
          ...commonItems,
          { icon: FiClipboard, label: 'Mes inscriptions', path: '/user/inscriptions' },
          { icon: FiAward, label: 'Mes certificats', path: '/user/certificats' },
          { icon: FiHelpCircle, label: 'Recommandations', path: '/user/questionnaire' },
        ];
    }
  };

  const menuItems = getMenuItems();

  const getRoleBadgeColor = () => {
    switch (user?.role) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'formateur':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-green-100 text-green-800';
    }
  };

  const getRoleLabel = () => {
    switch (user?.role) {
      case 'admin':
        return 'Administrateur';
      case 'formateur':
        return 'Formateur';
      default:
        return 'Utilisateur';
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-secondary-200">
        {/* Logo */}
        <div className="flex items-center h-16 px-6 border-b border-secondary-200">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">S</span>
            </div>
            <span className="text-lg font-bold text-secondary-800">Smart Skills</span>
          </Link>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-secondary-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <FiUser className="text-primary-600" />
            </div>
            <div>
              <p className="font-medium text-secondary-800">{user?.prenom} {user?.nom}</p>
              <span className={`badge ${getRoleBadgeColor()}`}>{getRoleLabel()}</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 overflow-y-auto">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-secondary-600 hover:bg-secondary-50'
                    }`}
                  >
                    <item.icon size={20} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-secondary-200">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 px-4 py-2.5 w-full text-secondary-600 hover:bg-secondary-50 rounded-lg transition-colors"
          >
            <FiLogOut size={20} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside className={`lg:hidden fixed inset-y-0 left-0 w-64 bg-white z-50 transform transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-secondary-200">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">S</span>
            </div>
            <span className="text-lg font-bold text-secondary-800">Smart Skills</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="text-secondary-500">
            <FiX size={24} />
          </button>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-secondary-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <FiUser className="text-primary-600" />
            </div>
            <div>
              <p className="font-medium text-secondary-800">{user?.prenom} {user?.nom}</p>
              <span className={`badge ${getRoleBadgeColor()}`}>{getRoleLabel()}</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 overflow-y-auto">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-secondary-600 hover:bg-secondary-50'
                    }`}
                  >
                    <item.icon size={20} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-secondary-200">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 px-4 py-2.5 w-full text-secondary-600 hover:bg-secondary-50 rounded-lg transition-colors"
          >
            <FiLogOut size={20} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Top Header */}
        <header className="bg-white shadow-sm sticky top-0 z-30">
          <div className="flex items-center justify-between h-16 px-4 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-secondary-600"
            >
              <FiMenu size={24} />
            </button>

            <div className="flex items-center space-x-4">
              <Link to="/formations" className="text-secondary-600 hover:text-primary-600 transition-colors text-sm">
                Voir le catalogue
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
