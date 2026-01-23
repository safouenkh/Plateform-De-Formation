import { useState, useEffect, memo } from 'react';
import { Link } from 'react-router-dom';
import { formationsAPI, inscriptionsAPI, certificatsAPI, recommandationsAPI, dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getNiveauColor, getNiveauLabel, getStatutColor, getStatutLabel } from '../utils/utils';
import {
  FiArrowRight, FiBook, FiUsers, FiAward, FiClock, FiStar,
  FiCalendar, FiHelpCircle, FiCheckCircle, FiTrendingUp,
  FiMapPin, FiDollarSign
} from 'react-icons/fi';

// ==================== PAGE D'ACCUEIL VISITEUR (non connecté) ====================
const VisitorHome = () => {
  const [featuredFormations, setFeaturedFormations] = useState([]);
  const [publicStats, setPublicStats] = useState({
    total_formations: 0,
    total_etudiants: 0,
    total_formateurs: 0,
    taux_satisfaction: 98
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [formationsRes, statsRes] = await Promise.all([
        formationsAPI.getAll({ is_featured: true, limit: 6 }),
        dashboardAPI.getPublicStats().catch(() => ({ data: { data: null } }))
      ]);

      const result = formationsRes.data?.data;
      const data = result?.data || result || formationsRes.data || [];
      setFeaturedFormations(Array.isArray(data) ? data : []);

      if (statsRes.data?.data) {
        setPublicStats(statsRes.data.data);
      }
    } catch (error) {
      console.error('Erreur chargement données:', error);
      setFeaturedFormations([]);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: FiBook,
      title: 'Formations de qualité',
      description: 'Des programmes conçus par des experts du développement web'
    },
    {
      icon: FiUsers,
      title: 'Formateurs expérimentés',
      description: 'Apprenez auprès de professionnels avec des années d\'expérience'
    },
    {
      icon: FiAward,
      title: 'Certificats reconnus',
      description: 'Obtenez des certificats pour valoriser vos compétences'
    },
    {
      icon: FiClock,
      title: 'Flexibilité horaire',
      description: 'Des sessions adaptées à votre emploi du temps'
    }
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 animate-fadeIn">
              Développez vos compétences avec{' '}
              <span className="text-primary-200">Smart Skills</span>
            </h1>
            <p className="text-xl text-primary-100 mb-8">
              Formations professionnelles en développement web.
              HTML, CSS, JavaScript, React, PHP, Laravel et plus encore.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/formations" className="btn bg-white text-primary-600 hover:bg-primary-50 px-8 py-3 text-lg">
                Voir les formations
              </Link>
              <Link to="/register" className="btn border-2 border-white text-white hover:bg-white hover:text-primary-600 px-8 py-3 text-lg">
                S'inscrire gratuitement
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white border-b border-secondary-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold text-primary-600">{publicStats.total_formations}+</p>
              <p className="text-secondary-600">Formations</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-primary-600">{publicStats.total_etudiants}+</p>
              <p className="text-secondary-600">Étudiants formés</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-primary-600">{publicStats.total_formateurs}+</p>
              <p className="text-secondary-600">Formateurs experts</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-primary-600">{publicStats.taux_satisfaction}%</p>
              <p className="text-secondary-600">Satisfaction</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-secondary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-secondary-800 mb-4">
              Pourquoi choisir Smart Skills ?
            </h2>
            <p className="text-secondary-600 max-w-2xl mx-auto">
              Une plateforme complète pour votre parcours de formation en développement web
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card card-hover text-center">
                <div className="w-14 h-14 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="text-primary-600" size={28} />
                </div>
                <h3 className="text-lg font-semibold text-secondary-800 mb-2">
                  {feature.title}
                </h3>
                <p className="text-secondary-600 text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Formations */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold text-secondary-800 mb-2">
                Formations populaires
              </h2>
              <p className="text-secondary-600">
                Découvrez nos formations les plus demandées
              </p>
            </div>
            <Link to="/formations" className="btn btn-outline hidden sm:flex items-center gap-2">
              Voir tout <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-40 bg-secondary-200 rounded-lg mb-4"></div>
                  <div className="h-4 bg-secondary-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-secondary-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredFormations.slice(0, 6).map((formation) => (
                <Link
                  key={formation.id}
                  to={`/formations/${formation.id}`}
                  className="card card-hover group"
                >
                  <div className="h-40 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg mb-4 flex items-center justify-center">
                    <FiBook className="text-white opacity-50" size={48} />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`badge ${getNiveauColor(formation.niveau)}`}>
                      {getNiveauLabel(formation.niveau)}
                    </span>
                    <span className="badge badge-secondary">{formation.categorie}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-secondary-800 mb-2 group-hover:text-primary-600 transition-colors">
                    {formation.titre}
                  </h3>
                  <p className="text-secondary-600 text-sm mb-4 line-clamp-2">
                    {formation.description}
                  </p>
                  <div className="mt-4 pt-4 border-t border-secondary-100">
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-secondary-500 text-xs text-secondary-400">
                        <span className="flex items-center gap-1">
                          <FiClock /> {formation.duree_heures}h
                        </span>
                      </div>
                      {formation.horaires && formation.horaires.length > 0 ? (
                        <div className="flex items-center gap-2 bg-primary-50 px-2 py-1 rounded-lg border border-primary-100">
                          <FiCalendar className="text-primary-600" size={12} />
                          <div className="text-[10px] leading-tight">
                            <p className="font-bold text-primary-700">
                              {new Date(formation.horaires[0].date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                            </p>
                            <p className="text-primary-600 opacity-80">
                              {formation.horaires[0].heure_debut.split(':').slice(0, 2).join(':')}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 bg-secondary-50 px-2 py-1 rounded-lg border border-secondary-100">
                          <FiCalendar className="text-secondary-400" size={12} />
                          <span className="text-[10px] text-secondary-500 font-medium italic">
                            Bientôt
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-xl font-bold text-primary-600">
                          {formation.prix} €
                        </p>
                        <span className="text-primary-600 text-sm font-medium flex items-center gap-1">
                          Détails <FiArrowRight size={14} />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="text-center mt-8 sm:hidden">
            <Link to="/formations" className="btn btn-outline">
              Voir toutes les formations
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-secondary-800 to-secondary-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Prêt à développer vos compétences ?
          </h2>
          <p className="text-secondary-300 mb-8 text-lg">
            Rejoignez des centaines d'étudiants qui ont transformé leur carrière avec Smart Skills
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn btn-primary px-8 py-3 text-lg">
              Commencer maintenant
            </Link>
            <Link to="/user/questionnaire" className="btn border-2 border-white text-white hover:bg-white hover:text-secondary-800 px-8 py-3 text-lg">
              Obtenir des recommandations
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

// ==================== PAGE D'ACCUEIL ÉTUDIANT ====================
const StudentHome = ({ user }) => {
  const [stats, setStats] = useState({
    inscriptions: 0,
    certificats: 0,
    enCours: 0
  });
  const [recentInscriptions, setRecentInscriptions] = useState([]);
  const [recommandations, setRecommandations] = useState([]);
  const [upcomingFormations, setUpcomingFormations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [inscRes, certRes, recoRes, formRes] = await Promise.all([
        inscriptionsAPI.getMy(),
        certificatsAPI.getMy(),
        recommandationsAPI.getMy().catch(() => ({ data: [] })),
        formationsAPI.getAll({ is_featured: true, limit: 4 }).catch(() => ({ data: [] }))
      ]);

      const extractData = (res) => {
        const result = res.data?.data;
        return result?.data || result || res.data || [];
      };

      const inscriptions = extractData(inscRes);
      const certificats = extractData(certRes);
      const recos = extractData(recoRes);
      const formations = extractData(formRes);

      setStats({
        inscriptions: inscriptions.length,
        certificats: certificats.length,
        enCours: inscriptions.filter(i => i.statut === 'confirmee').length
      });

      setRecentInscriptions(inscriptions.slice(0, 3));
      setRecommandations(recos.slice(0, 3));
      setUpcomingFormations(Array.isArray(formations) ? formations.slice(0, 4) : []);
    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Hero Section Étudiant */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                Bonjour, {user?.prenom} ! 👋
              </h1>
              <p className="text-primary-100 text-lg">
                Bienvenue sur votre espace de formation Smart Skills
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/formations" className="btn bg-white text-primary-600 hover:bg-primary-50">
                <FiBook className="mr-2" /> Explorer les formations
              </Link>
              <Link to="/user/questionnaire" className="btn border-2 border-white text-white hover:bg-white hover:text-primary-600">
                <FiHelpCircle className="mr-2" /> Recommandations
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm">Mes inscriptions</p>
                <p className="text-3xl font-bold text-secondary-800">{stats.inscriptions}</p>
              </div>
              <div className="w-14 h-14 bg-primary-100 rounded-xl flex items-center justify-center">
                <FiBook className="text-primary-600" size={28} />
              </div>
            </div>
            <Link to="/user/inscriptions" className="text-primary-600 text-sm mt-3 flex items-center hover:underline">
              Voir mes inscriptions <FiArrowRight className="ml-1" size={14} />
            </Link>
          </div>

          <div className="card bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm">Formations en cours</p>
                <p className="text-3xl font-bold text-secondary-800">{stats.enCours}</p>
              </div>
              <div className="w-14 h-14 bg-yellow-100 rounded-xl flex items-center justify-center">
                <FiClock className="text-yellow-600" size={28} />
              </div>
            </div>
            <p className="text-secondary-400 text-sm mt-3">
              {stats.enCours > 0 ? 'Continuez votre progression !' : 'Inscrivez-vous à une formation'}
            </p>
          </div>

          <div className="card bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm">Certificats obtenus</p>
                <p className="text-3xl font-bold text-secondary-800">{stats.certificats}</p>
              </div>
              <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
                <FiAward className="text-green-600" size={28} />
              </div>
            </div>
            <Link to="/user/certificats" className="text-primary-600 text-sm mt-3 flex items-center hover:underline">
              Voir mes certificats <FiArrowRight className="ml-1" size={14} />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Mes inscriptions récentes */}
          <div className="lg:col-span-2">
            <div className="card bg-white">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-secondary-800">Mes formations</h2>
                <Link to="/user/inscriptions" className="text-primary-600 text-sm hover:underline flex items-center">
                  Voir tout <FiArrowRight className="ml-1" size={14} />
                </Link>
              </div>

              {recentInscriptions.length > 0 ? (
                <div className="space-y-4">
                  {recentInscriptions.map((inscription) => (
                    <div key={inscription.id} className="flex items-center gap-4 p-4 bg-secondary-50 rounded-xl">
                      <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FiBook className="text-primary-600" size={24} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-secondary-800 truncate">
                          {inscription.formation?.titre || 'Formation'}
                        </h3>
                        <p className="text-sm text-secondary-500">
                          Inscrit le {new Date(inscription.date_inscription).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <span className={`badge ${getStatutColor(inscription.statut)}`}>
                        {getStatutLabel(inscription.statut)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-secondary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiBook className="text-secondary-400" size={32} />
                  </div>
                  <p className="text-secondary-500 mb-4">Vous n'avez pas encore d'inscription</p>
                  <Link to="/formations" className="btn btn-primary">
                    Découvrir les formations
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Actions rapides */}
          <div className="space-y-6">
            {/* Progression */}
            <div className="card bg-gradient-to-br from-primary-500 to-primary-700 text-white">
              <div className="flex items-center gap-3 mb-4">
                <FiTrendingUp size={24} />
                <h3 className="font-semibold">Ma progression</h3>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-primary-100">Formations terminées</span>
                  <span className="font-bold">{stats.certificats}</span>
                </div>
                <div className="w-full bg-primary-400 rounded-full h-2">
                  <div
                    className="bg-white rounded-full h-2 transition-all"
                    style={{ width: stats.inscriptions > 0 ? `${(stats.certificats / stats.inscriptions) * 100}%` : '0%' }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Actions rapides */}
            <div className="card bg-white">
              <h3 className="font-semibold text-secondary-800 mb-4">Actions rapides</h3>
              <div className="space-y-3">
                <Link to="/formations" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary-50 transition-colors">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <FiBook className="text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-secondary-800">Catalogue</p>
                    <p className="text-xs text-secondary-500">Explorer les formations</p>
                  </div>
                </Link>
                <Link to="/user/questionnaire" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary-50 transition-colors">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <FiHelpCircle className="text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-secondary-800">Questionnaire</p>
                    <p className="text-xs text-secondary-500">Obtenir des recommandations</p>
                  </div>
                </Link>
                <Link to="/user/certificats" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary-50 transition-colors">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <FiAward className="text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-secondary-800">Certificats</p>
                    <p className="text-xs text-secondary-500">Télécharger mes diplômes</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Formations recommandées */}
        {upcomingFormations.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-secondary-800">Formations populaires</h2>
              <Link to="/formations" className="text-primary-600 text-sm hover:underline flex items-center">
                Voir tout <FiArrowRight className="ml-1" size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {upcomingFormations.map((formation) => (
                <Link key={formation.id} to={`/formations/${formation.id}`} className="card bg-white card-hover">
                  <div className="h-24 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg mb-3 flex items-center justify-center">
                    <FiBook className="text-white opacity-50" size={32} />
                  </div>
                  <h3 className="font-medium text-secondary-800 mb-1 line-clamp-1">{formation.titre}</h3>
                  <div className="mt-3 pt-3 border-t border-secondary-100">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-xs text-secondary-400">
                        <span>{formation.duree_heures}h • {formation.categorie}</span>
                      </div>
                      {formation.horaires && formation.horaires.length > 0 ? (
                        <div className="flex items-center gap-2 bg-primary-50 px-2 py-1 rounded-lg border border-primary-100">
                          <FiCalendar className="text-primary-600" size={12} />
                          <span className="text-[10px] font-bold text-primary-700">
                            Prochainement: {new Date(formation.horaires[0].date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 bg-secondary-50 px-2 py-1 rounded-lg border border-secondary-100">
                          <FiCalendar className="text-secondary-400" size={12} />
                          <span className="text-[10px] text-secondary-500 font-medium">Bientôt disponible</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <p className="text-lg font-bold text-primary-600">{formation.prix} €</p>
                        <FiArrowRight className="text-primary-600" size={14} />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== PAGE D'ACCUEIL FORMATEUR ====================
const FormateurHome = ({ user }) => {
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
      const data = response.data?.data || response.data;
      if (data) {
        setStats(data);
      }
    } catch (error) {
      console.error('Erreur chargement stats formateur:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Hero Section Formateur */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                Bonjour, {user?.prenom} ! 👨‍🏫
              </h1>
              <p className="text-blue-100 text-lg">
                Bienvenue sur votre espace formateur Smart Skills
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/formateur/formations" className="btn bg-white text-blue-600 hover:bg-blue-50">
                <FiBook className="mr-2" /> Mes formations
              </Link>
              <Link to="/formateur/participants" className="btn border-2 border-white text-white hover:bg-white hover:text-blue-600">
                <FiUsers className="mr-2" /> Mes participants
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm">Mes formations</p>
                <p className="text-3xl font-bold text-secondary-800">{stats.formations}</p>
              </div>
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                <FiBook className="text-blue-600" size={28} />
              </div>
            </div>
          </div>

          <div className="card bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm">Total participants</p>
                <p className="text-3xl font-bold text-secondary-800">{stats.participants}</p>
              </div>
              <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
                <FiUsers className="text-green-600" size={28} />
              </div>
            </div>
          </div>

          <div className="card bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm">Sessions à venir</p>
                <p className="text-3xl font-bold text-secondary-800">{stats.sessionsAVenir}</p>
              </div>
              <div className="w-14 h-14 bg-yellow-100 rounded-xl flex items-center justify-center">
                <FiCalendar className="text-yellow-600" size={28} />
              </div>
            </div>
          </div>

          <div className="card bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-secondary-500 text-sm">Certificats délivrés</p>
                <p className="text-3xl font-bold text-secondary-800">{stats.certificatsDelivres}</p>
              </div>
              <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center">
                <FiAward className="text-purple-600" size={28} />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Section principale */}
          <div className="lg:col-span-2 space-y-6">
            {/* Prochaines sessions */}
            <div className="card bg-white">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-secondary-800">Prochaines sessions</h2>
                <Link to="/formateur/formations" className="text-blue-600 text-sm hover:underline flex items-center">
                  Voir tout <FiArrowRight className="ml-1" size={14} />
                </Link>
              </div>

              <div className="space-y-4">
                {stats.prochaines_sessions && stats.prochaines_sessions.length > 0 ? (
                  stats.prochaines_sessions.map((session) => (
                    <div key={session.id} className="flex items-center gap-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FiCalendar className="text-blue-600" size={24} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-secondary-800">{session.formation?.titre}</h3>
                        <p className="text-sm text-secondary-500">
                          {new Date(session.date_debut).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })} • {session.heure_debut.split(':').slice(0, 2).join(':')} - {session.heure_fin.split(':').slice(0, 2).join(':')}
                        </p>
                      </div>
                      {session.salle && (
                        <span className="badge bg-blue-100 text-blue-800">{session.salle.nom}</span>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 bg-secondary-50 rounded-xl border border-dashed border-secondary-300">
                    <FiCalendar className="text-secondary-300 mx-auto mb-2" size={32} />
                    <p className="text-secondary-500">Aucune session planifiée</p>
                  </div>
                )}
              </div>
            </div>

            {/* Statistiques détaillées */}
            <div className="card bg-white">
              <h2 className="text-xl font-bold text-secondary-800 mb-6">Statistiques du mois</h2>
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center p-4 bg-secondary-50 rounded-xl">
                  <p className="text-3xl font-bold text-blue-600">{stats.participants}</p>
                  <p className="text-secondary-500 text-sm">Participants formés</p>
                </div>
                <div className="text-center p-4 bg-secondary-50 rounded-xl">
                  <p className="text-3xl font-bold text-green-600">{stats.certificatsDelivres}</p>
                  <p className="text-secondary-500 text-sm">Certificats délivrés</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Actions rapides */}
            <div className="card bg-white">
              <h3 className="font-semibold text-secondary-800 mb-4">Actions rapides</h3>
              <div className="space-y-3">
                <Link to="/formateur/formations" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary-50 transition-colors">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FiBook className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-secondary-800">Mes formations</p>
                    <p className="text-xs text-secondary-500">Gérer mes cours</p>
                  </div>
                </Link>
                <Link to="/formateur/participants" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary-50 transition-colors">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <FiUsers className="text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-secondary-800">Participants</p>
                    <p className="text-xs text-secondary-500">Voir la liste</p>
                  </div>
                </Link>
              </div>
            </div>

            {/* Infos */}
            <div className="card bg-gradient-to-br from-blue-500 to-blue-700 text-white">
              <div className="flex items-center gap-3 mb-4">
                <FiCheckCircle size={24} />
                <h3 className="font-semibold">Performance</h3>
              </div>
              <p className="text-blue-100 text-sm mb-4">
                Excellent travail ! Vos participants ont un taux de réussite de 95%.
              </p>
              <div className="w-full bg-blue-400 rounded-full h-2">
                <div className="bg-white rounded-full h-2" style={{ width: '95%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== COMPOSANT PRINCIPAL ====================
const Home = () => {
  const { isAuthenticated, user } = useAuth();

  // Si non connecté, afficher la page visiteur
  if (!isAuthenticated || !user) {
    return <VisitorHome />;
  }

  // Si formateur, afficher la page formateur
  if (user.role === 'formateur') {
    return <FormateurHome user={user} />;
  }

  // Si utilisateur (étudiant), afficher la page étudiant
  if (user.role === 'utilisateur') {
    return <StudentHome user={user} />;
  }

  // Par défaut (admin ou autre), afficher la page visiteur
  return <VisitorHome />;
};

export default Home;
