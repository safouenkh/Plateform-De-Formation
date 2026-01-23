import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { inscriptionsAPI, certificatsAPI, recommandationsAPI } from '../../services/api';
import { FiBook, FiAward, FiClock, FiArrowRight, FiHelpCircle, FiCalendar } from 'react-icons/fi';

const UserDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    inscriptions: 0,
    certificats: 0,
    enCours: 0
  });
  const [recentInscriptions, setRecentInscriptions] = useState([]);
  const [recommandations, setRecommandations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [inscRes, certRes, recoRes] = await Promise.all([
        inscriptionsAPI.getMy(),
        certificatsAPI.getMy(),
        recommandationsAPI.getMy().catch(() => ({ data: [] }))
      ]);

      const extractData = (res) => {
        const result = res.data?.data;
        return result?.data || result || res.data || [];
      };

      const inscriptions = extractData(inscRes);
      const certificats = extractData(certRes);
      const recos = extractData(recoRes);

      setStats({
        inscriptions: inscriptions.length,
        certificats: certificats.length,
        enCours: inscriptions.filter(i => i.statut === 'confirmee' || i.statut === 'en_attente').length
      });

      setRecentInscriptions(inscriptions.slice(0, 3));
      setRecommandations(recos.slice(0, 3));
    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatutColor = (statut) => {
    switch (statut) {
      case 'confirmee':
        return 'bg-green-100 text-green-800';
      case 'en_attente':
        return 'bg-yellow-100 text-yellow-800';
      case 'annulee':
        return 'bg-red-100 text-red-800';
      case 'terminee':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-secondary-100 text-secondary-800';
    }
  };

  const getStatutLabel = (statut) => {
    switch (statut) {
      case 'confirmee':
        return 'Confirmée';
      case 'en_attente':
        return 'En attente';
      case 'annulee':
        return 'Annulée';
      case 'terminee':
        return 'Terminée';
      default:
        return statut;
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
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Bonjour, {user?.prenom} ! 👋</h1>
        <p className="text-primary-100">
          Bienvenue sur votre espace personnel Smart Skills
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary-500 text-sm">Inscriptions</p>
              <p className="text-3xl font-bold text-secondary-800">{stats.inscriptions}</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
              <FiBook className="text-primary-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary-500 text-sm">En cours</p>
              <p className="text-3xl font-bold text-secondary-800">{stats.enCours}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <FiClock className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-secondary-500 text-sm">Certificats</p>
              <p className="text-3xl font-bold text-secondary-800">{stats.certificats}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <FiAward className="text-green-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/formations" className="card card-hover group">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-secondary-800 group-hover:text-primary-600">
                Découvrir les formations
              </h3>
              <p className="text-secondary-500 text-sm">
                Parcourez notre catalogue
              </p>
            </div>
            <FiArrowRight className="text-secondary-400 group-hover:text-primary-600" />
          </div>
        </Link>

        <Link to="/user/questionnaire" className="card card-hover group">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-secondary-800 group-hover:text-primary-600">
                Recommandations IA
              </h3>
              <p className="text-secondary-500 text-sm">
                Trouvez la formation idéale
              </p>
            </div>
            <FiHelpCircle className="text-secondary-400 group-hover:text-primary-600" />
          </div>
        </Link>
      </div>

      {/* Recent Inscriptions */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-secondary-800">Mes inscriptions récentes</h2>
          <Link to="/user/inscriptions" className="text-primary-600 text-sm hover:underline">
            Voir tout
          </Link>
        </div>

        {recentInscriptions.length === 0 ? (
          <div className="text-center py-8 text-secondary-500">
            <FiBook className="mx-auto mb-2" size={32} />
            <p>Aucune inscription pour le moment</p>
            <Link to="/formations" className="text-primary-600 hover:underline text-sm mt-2 inline-block">
              Découvrir les formations
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentInscriptions.map(inscription => (
              <div key={inscription.id} className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-secondary-800">
                    {inscription.formation?.titre}
                  </h3>
                  <p className="text-sm text-secondary-500">
                    Inscrit le {new Date(inscription.created_at).toLocaleDateString('fr-FR')}
                    {inscription.horaire && (
                      <span className="block text-primary-600 font-medium">
                        Session: {new Date(inscription.horaire.date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} à {inscription.horaire.heure_debut.split(':').slice(0, 2).join(':')}
                      </span>
                    )}
                  </p>
                </div>
                <span className={`badge ${getStatutColor(inscription.statut)}`}>
                  {getStatutLabel(inscription.statut)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recommendations */}
      {recommandations.length > 0 && (
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-secondary-800">Formations recommandées</h2>
          </div>
          <div className="space-y-4">
            {recommandations.map(reco => (
              <Link
                key={reco.id}
                to={`/formations/${reco.formation_id}`}
                className="flex items-center justify-between p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
              >
                <div>
                  <h3 className="font-medium text-secondary-800">
                    {reco.formation?.titre}
                  </h3>
                  <p className="text-sm text-secondary-500">
                    Score de compatibilité: {reco.score}%
                  </p>
                </div>
                <FiArrowRight className="text-primary-600" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
