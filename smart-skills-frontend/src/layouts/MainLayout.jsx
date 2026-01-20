import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiX, FiUser, FiLogOut, FiBook, FiHome } from 'react-icons/fi';

const MainLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">S</span>
              </div>
              <span className="text-xl font-bold text-secondary-800">Smart Skills</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-secondary-600 hover:text-primary-600 transition-colors flex items-center gap-2">
                <FiHome /> Accueil
              </Link>
              <Link to="/formations" className="text-secondary-600 hover:text-primary-600 transition-colors flex items-center gap-2">
                <FiBook /> Formations
              </Link>
              
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <Link 
                    to="/dashboard" 
                    className="text-secondary-600 hover:text-primary-600 transition-colors flex items-center gap-2"
                  >
                    <FiUser /> {user?.prenom}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="btn btn-outline flex items-center gap-2"
                  >
                    <FiLogOut /> Déconnexion
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link to="/login" className="text-secondary-600 hover:text-primary-600 transition-colors">
                    Connexion
                  </Link>
                  <Link to="/register" className="btn btn-primary">
                    S'inscrire
                  </Link>
                </div>
              )}
            </nav>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 text-secondary-600"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <nav className="md:hidden py-4 border-t border-secondary-100 animate-fadeIn">
              <div className="flex flex-col space-y-4">
                <Link 
                  to="/" 
                  className="text-secondary-600 hover:text-primary-600 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Accueil
                </Link>
                <Link 
                  to="/formations" 
                  className="text-secondary-600 hover:text-primary-600 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Formations
                </Link>
                
                {isAuthenticated ? (
                  <>
                    <Link 
                      to="/dashboard" 
                      className="text-secondary-600 hover:text-primary-600 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Mon espace
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="text-left text-secondary-600 hover:text-primary-600 transition-colors"
                    >
                      Déconnexion
                    </button>
                  </>
                ) : (
                  <>
                    <Link 
                      to="/login" 
                      className="text-secondary-600 hover:text-primary-600 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Connexion
                    </Link>
                    <Link 
                      to="/register" 
                      className="btn btn-primary text-center"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      S'inscrire
                    </Link>
                  </>
                )}
              </div>
            </nav>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-secondary-800 text-secondary-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">S</span>
                </div>
                <span className="text-xl font-bold text-white">Smart Skills</span>
              </div>
              <p className="text-sm">
                Plateforme de formation professionnelle pour développer vos compétences numériques.
              </p>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4">Formations</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/formations?categorie=frontend" className="hover:text-white transition-colors">Frontend</Link></li>
                <li><Link to="/formations?categorie=backend" className="hover:text-white transition-colors">Backend</Link></li>
                <li><Link to="/formations?categorie=fullstack" className="hover:text-white transition-colors">Full Stack</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4">Liens utiles</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/formations" className="hover:text-white transition-colors">Catalogue</Link></li>
                <li><Link to="/register" className="hover:text-white transition-colors">S'inscrire</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Connexion</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4">Contact</h3>
              <ul className="space-y-2 text-sm">
                <li>contact@smartskills.com</li>
                <li>+33 1 23 45 67 89</li>
                <li>Paris, France</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-secondary-700 mt-8 pt-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} Smart Skills. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
