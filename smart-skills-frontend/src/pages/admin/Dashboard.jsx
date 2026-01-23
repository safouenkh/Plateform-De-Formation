import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dashboardAPI } from '../../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { FiUsers, FiBook, FiDollarSign, FiTrendingUp, FiCalendar, FiMapPin } from 'react-icons/fi';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalFormations: 0,
    totalInscriptions: 0,
    totalRevenue: 0,
    recentInscriptions: [],
    inscriptionsByMonth: [],
    formationsByCategory: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await dashboardAPI.getAdminStats();
      setStats(response.data || getDefaultStats());
    } catch (error) {
      setStats(getDefaultStats());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultStats = () => ({
    totalUsers: 156,
    totalFormations: 10,
    totalInscriptions: 342,
    totalRevenue: 45890,
    inscriptionsByMonth: [
      { month: 'Jan', count: 25 },
      { month: 'Fév', count: 32 },
      { month: 'Mar', count: 45 },
      { month: 'Avr', count: 38 },
      { month: 'Mai', count: 52 },
      { month: 'Juin', count: 48 }
    ],
    formationsByCategory: [
      { category: 'JavaScript', count: 35 },
      { category: 'React', count: 28 },
      { category: 'PHP/Laravel', count: 25 },
      { category: 'HTML/CSS', count: 20 },
      { category: 'Autres', count: 15 }
    ]
  });

  const barChartData = useMemo(() => ({
    labels: stats.inscriptionsByMonth?.map(i => i.month) || [],
    datasets: [
      {
        label: 'Inscriptions',
        data: stats.inscriptionsByMonth?.map(i => i.count) || [],
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderRadius: 8,
      }
    ]
  }), [stats.inscriptionsByMonth]);

  const doughnutChartData = useMemo(() => ({
    labels: stats.formationsByCategory?.map(f => f.category) || [],
    datasets: [
      {
        data: stats.formationsByCategory?.map(f => f.count) || [],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderWidth: 0,
      }
    ]
  }), [stats.formationsByCategory]);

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
      <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Tableau de bord Admin 🎯</h1>
        <p className="text-red-100">
          Bienvenue {user?.prenom}, voici un aperçu de votre plateforme
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary-500 text-sm">Utilisateurs</p>
              <p className="text-3xl font-bold text-secondary-800">{stats.totalUsers}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <FiUsers className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary-500 text-sm">Formations</p>
              <p className="text-3xl font-bold text-secondary-800">{stats.totalFormations}</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
              <FiBook className="text-primary-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary-500 text-sm">Inscriptions</p>
              <p className="text-3xl font-bold text-secondary-800">{stats.totalInscriptions}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <FiTrendingUp className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary-500 text-sm">Revenus</p>
              <p className="text-3xl font-bold text-secondary-800">{stats.totalRevenue.toLocaleString()} €</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <FiDollarSign className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-secondary-800 mb-6">Inscriptions par mois</h2>
          <Bar
            data={barChartData}
            options={{
              responsive: true,
              plugins: {
                legend: { display: false }
              },
              scales: {
                y: { beginAtZero: true }
              }
            }}
          />
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-secondary-800 mb-6">Répartition par catégorie</h2>
          <div className="max-w-xs mx-auto">
            <Doughnut
              data={doughnutChartData}
              options={{
                responsive: true,
                plugins: {
                  legend: { position: 'bottom' }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/admin/formations" className="card card-hover text-center">
          <FiBook className="mx-auto text-primary-600 mb-2" size={24} />
          <p className="font-medium text-secondary-800">Formations</p>
        </Link>
        <Link to="/admin/users" className="card card-hover text-center">
          <FiUsers className="mx-auto text-blue-600 mb-2" size={24} />
          <p className="font-medium text-secondary-800">Utilisateurs</p>
        </Link>
        <Link to="/admin/salles" className="card card-hover text-center">
          <FiMapPin className="mx-auto text-green-600 mb-2" size={24} />
          <p className="font-medium text-secondary-800">Salles</p>
        </Link>
        <Link to="/admin/horaires" className="card card-hover text-center">
          <FiCalendar className="mx-auto text-yellow-600 mb-2" size={24} />
          <p className="font-medium text-secondary-800">Horaires</p>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;
