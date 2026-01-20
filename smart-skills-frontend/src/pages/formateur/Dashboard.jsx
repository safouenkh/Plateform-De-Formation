import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dashboardAPI } from '../../services/api';
import { FiBook, FiUsers, FiCalendar, FiAward } from 'react-icons/fi';

const FormateurDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    formations: 0,
    participants: 0,
    sessionsAVenir: 0,
    certificatsDelivres: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await dashboardAPI.getFormateurStats();
      setStats(response.data || {
        formations: 5,
        participants: 45,
        sessionsAVenir: 3,
        certificatsDelivres: 32
      });
    } catch (error) {
      // Stats par défaut en cas d'erreur
      setStats({
        formations: 5,
        participants: 45,
        sessionsAVenir: 3,
        certificatsDelivres: 32
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Bonjour, {user?.prenom} ! 👨‍🏫</h1>
        <p className="text-blue-100">
          Bienvenue sur votre espace formateur Smart Skills
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary-500 text-sm">Mes formations</p>
              <p className="text-3xl font-bold text-secondary-800">{stats.formations}</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
              <FiBook className="text-primary-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary-500 text-sm">Participants</p>
              <p className="text-3xl font-bold text-secondary-800">{stats.participants}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <FiUsers className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary-500 text-sm">Sessions à venir</p>
              <p className="text-3xl font-bold text-secondary-800">{stats.sessionsAVenir}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <FiCalendar className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary-500 text-sm">Certificats délivrés</p>
              <p className="text-3xl font-bold text-secondary-800">{stats.certificatsDelivres}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <FiAward className="text-green-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/formateur/formations" className="card card-hover">
          <h3 className="font-semibold text-secondary-800 mb-2">Mes formations</h3>
          <p className="text-secondary-500 text-sm">
            Consultez et gérez vos formations attribuées
          </p>
        </Link>

        <Link to="/formateur/participants" className="card card-hover">
          <h3 className="font-semibold text-secondary-800 mb-2">Mes participants</h3>
          <p className="text-secondary-500 text-sm">
            Suivez la progression de vos participants
          </p>
        </Link>
      </div>
    </div>
  );
};

export default FormateurDashboard;
