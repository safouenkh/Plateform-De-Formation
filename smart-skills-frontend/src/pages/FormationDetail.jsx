import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { formationsAPI, inscriptionsAPI, horairesAPI, paiementsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { 
  FiArrowLeft, FiClock, FiUsers, FiCalendar, FiCheck, 
  FiMapPin, FiBook, FiStar, FiUser, FiCreditCard, FiDollarSign,
  FiAlertCircle, FiCheckCircle, FiLoader, FiLock, FiShield
} from 'react-icons/fi';

const FormationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  
  const [formation, setFormation] = useState(null);
  const [horaires, setHoraires] = useState([]);
  const [selectedHoraire, setSelectedHoraire] = useState(null);
  const [modePaiement, setModePaiement] = useState('');
  const [loading, setLoading] = useState(true);
  const [inscriptionLoading, setInscriptionLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  
  // Nouveaux états pour la gestion de l'inscription existante
  const [existingInscription, setExistingInscription] = useState(null);
  const [checkingInscription, setCheckingInscription] = useState(false);
  
  // États pour le flux de paiement
  const [paymentStep, setPaymentStep] = useState(1); // 1: choix, 2: détails carte, 3: confirmation
  const [cardInfo, setCardInfo] = useState({
    numero: '',
    nom: '',
    expiration: '',
    cvv: ''
  });
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    loadFormation();
  }, [id]);

  // Vérifier si l'utilisateur est déjà inscrit quand il est connecté
  useEffect(() => {
    if (isAuthenticated && user && formation) {
      checkExistingInscription();
    }
  }, [isAuthenticated, user, formation]);

  const checkExistingInscription = async () => {
    if (!isAuthenticated || !user || user.role !== 'utilisateur') return;
    
    setCheckingInscription(true);
    try {
      const response = await inscriptionsAPI.getMy();
      const inscriptions = response.data.data || response.data || [];
      
      // Chercher une inscription pour cette formation qui n'est pas annulée
      const existing = inscriptions.find(
        ins => ins.formation_id == id && ins.statut !== 'annulee'
      );
      
      setExistingInscription(existing || null);
    } catch (error) {
      console.error('Erreur vérification inscription:', error);
    } finally {
      setCheckingInscription(false);
    }
  };

  const loadFormation = async () => {
    try {
      const [formationRes, horairesRes] = await Promise.all([
        formationsAPI.getById(id),
        horairesAPI.getByFormation(id).catch(() => ({ data: [] }))
      ]);
      
      setFormation(formationRes.data.data || formationRes.data);
      // Filtrer pour ne garder que les sessions futures avec statut 'planifie'
      const allHoraires = horairesRes.data.data || horairesRes.data || [];
      const futureHoraires = allHoraires.filter(h => {
        const dateDebut = new Date(h.date_debut);
        return dateDebut >= new Date() && h.statut === 'planifie';
      });
      setHoraires(futureHoraires);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Formation non trouvée');
      navigate('/formations');
    } finally {
      setLoading(false);
    }
  };

  // Formater la date en français
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  // Formater l'heure
  const formatTime = (timeString) => {
    if (!timeString) return '';
    // Si c'est déjà au format HH:MM ou HH:MM:SS
    const parts = timeString.split(':');
    return `${parts[0]}:${parts[1]}`;
  };

  // Vérifier si une session a des places disponibles
  const getSessionPlaces = (horaireId) => {
    // Le nombre de places est géré au niveau de la formation
    return formation?.places_disponibles || 0;
  };

  // Ouvrir le modal de paiement
  const openPaymentModal = () => {
    if (!isAuthenticated) {
      toast.error('Veuillez vous connecter pour vous inscrire');
      navigate('/login');
      return;
    }

    if (user?.role !== 'utilisateur') {
      toast.error('Seuls les utilisateurs peuvent s\'inscrire aux formations');
      return;
    }

    if (formation.places_disponibles <= 0) {
      toast.error('Désolé, cette formation n\'a plus de places disponibles');
      return;
    }

    if (horaires.length > 0 && !selectedHoraire) {
      toast.error('Veuillez sélectionner une session');
      return;
    }

    setShowPaymentModal(true);
  };

  // Réinitialiser le modal de paiement
  const resetPaymentModal = () => {
    setShowPaymentModal(false);
    setModePaiement('');
    setPaymentStep(1);
    setCardInfo({ numero: '', nom: '', expiration: '', cvv: '' });
    setProcessingPayment(false);
    setPaymentSuccess(false);
  };

  // Formater le numéro de carte
  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : value;
  };

  // Formater la date d'expiration
  const formatExpiration = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  // Valider les informations de carte
  const isCardValid = () => {
    return cardInfo.numero.replace(/\s/g, '').length === 16 &&
           cardInfo.nom.length >= 3 &&
           cardInfo.expiration.length === 5 &&
           cardInfo.cvv.length >= 3;
  };

  // Simuler le paiement en ligne
  const processOnlinePayment = async () => {
    setProcessingPayment(true);
    
    // Simulation d'un délai de traitement
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    try {
      // Créer l'inscription
      const inscriptionRes = await inscriptionsAPI.create({
        formation_id: formation.id,
        horaire_id: selectedHoraire,
        mode_paiement: 'en_ligne'
      });
      
      setPaymentSuccess(true);
      setPaymentStep(3);
      
      // Recharger pour mettre à jour l'état
      await checkExistingInscription();
      
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors du paiement';
      toast.error(message);
      setProcessingPayment(false);
    }
  };

  // Inscription avec paiement sur place
  const processOnSitePayment = async () => {
    setInscriptionLoading(true);
    
    try {
      await inscriptionsAPI.create({
        formation_id: formation.id,
        horaire_id: selectedHoraire,
        mode_paiement: 'sur_place'
      });
      
      setPaymentSuccess(true);
      setPaymentStep(3);
      
      // Recharger pour mettre à jour l'état
      await checkExistingInscription();
      
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de l\'inscription';
      toast.error(message);
    } finally {
      setInscriptionLoading(false);
    }
  };

  const handleInscription = async () => {
    if (!modePaiement) {
      toast.error('Veuillez choisir un mode de paiement');
      return;
    }

    if (modePaiement === 'en_ligne') {
      setPaymentStep(2); // Aller aux détails de carte
    } else {
      await processOnSitePayment();
    }
  };

  const getNiveauColor = (niveau) => {
    switch (niveau) {
      case 'debutant':
        return 'bg-green-100 text-green-800';
      case 'intermediaire':
        return 'bg-yellow-100 text-yellow-800';
      case 'avance':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-secondary-100 text-secondary-800';
    }
  };

  const getNiveauLabel = (niveau) => {
    switch (niveau) {
      case 'debutant':
        return 'Débutant';
      case 'intermediaire':
        return 'Intermédiaire';
      case 'avance':
        return 'Avancé';
      default:
        return niveau;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!formation) {
    return null;
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link 
            to="/formations" 
            className="inline-flex items-center gap-2 text-primary-200 hover:text-white mb-6"
          >
            <FiArrowLeft /> Retour au catalogue
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-start gap-8">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-4">
                <span className={`badge ${getNiveauColor(formation.niveau)}`}>
                  {getNiveauLabel(formation.niveau)}
                </span>
                <span className="badge bg-white/20 text-white">{formation.categorie}</span>
                {formation.is_featured && (
                  <span className="badge bg-yellow-400 text-yellow-900 flex items-center gap-1">
                    <FiStar size={12} /> Populaire
                  </span>
                )}
              </div>

              <h1 className="text-3xl lg:text-4xl font-bold mb-4">{formation.titre}</h1>
              <p className="text-primary-100 text-lg mb-6">{formation.description}</p>

              <div className="flex flex-wrap gap-6 text-primary-100">
                <span className="flex items-center gap-2">
                  <FiClock /> {formation.duree_heures} heures
                </span>
                <span className="flex items-center gap-2">
                  <FiUsers /> {formation.places_disponibles} places disponibles
                </span>
              </div>
            </div>

            {/* Prix Card */}
            <div className="bg-white rounded-2xl p-6 text-secondary-800 w-full lg:w-80 shadow-xl">
              <div className="text-center mb-6">
                <p className="text-4xl font-bold text-primary-600">{formation.prix} €</p>
                <p className="text-secondary-500">TTC</p>
              </div>

              {/* Indicateur de places disponibles */}
              <div className={`flex items-center gap-2 p-3 rounded-lg mb-4 ${
                formation.places_disponibles > 5 
                  ? 'bg-green-50 text-green-700' 
                  : formation.places_disponibles > 0 
                    ? 'bg-orange-50 text-orange-700'
                    : 'bg-red-50 text-red-700'
              }`}>
                <FiUsers />
                <span className="font-medium">
                  {formation.places_disponibles > 0 
                    ? `${formation.places_disponibles} place${formation.places_disponibles > 1 ? 's' : ''} disponible${formation.places_disponibles > 1 ? 's' : ''}`
                    : 'Complet'}
                </span>
              </div>

              {/* Affichage si déjà inscrit */}
              {existingInscription ? (
                <div className="mb-4">
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <FiCheckCircle className="text-green-600" size={24} />
                      </div>
                      <div>
                        <p className="font-semibold text-green-800">Vous êtes inscrit !</p>
                        <p className="text-sm text-green-600">
                          Statut: {existingInscription.statut === 'en_attente' ? 'En attente de paiement' : 
                                   existingInscription.statut === 'confirmee' ? 'Confirmée' : 
                                   existingInscription.statut === 'terminee' ? 'Terminée' : existingInscription.statut}
                        </p>
                      </div>
                    </div>
                    
                    {existingInscription.mode_paiement === 'sur_place' && existingInscription.statut === 'confirmee' && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-3 text-sm">
                        <p className="text-yellow-800 font-medium flex items-center gap-2">
                          <FiDollarSign /> Paiement sur place
                        </p>
                        <p className="text-yellow-700 mt-1">
                          N'oubliez pas de régler {formation.prix} € le jour de la formation.
                        </p>
                      </div>
                    )}
                    
                    {existingInscription.mode_paiement === 'en_ligne' && existingInscription.statut === 'en_attente' && (
                      <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mt-3 text-sm">
                        <p className="text-orange-800 font-medium flex items-center gap-2">
                          <FiCreditCard /> Paiement en attente
                        </p>
                        <p className="text-orange-700 mt-1">
                          Votre paiement est en cours de traitement.
                        </p>
                      </div>
                    )}
                    
                    <button
                      onClick={() => navigate('/user/inscriptions')}
                      className="btn btn-secondary w-full mt-4 py-2"
                    >
                      Voir mes inscriptions
                    </button>
                  </div>
                </div>
              ) : checkingInscription ? (
                <div className="flex items-center justify-center py-4 mb-4">
                  <FiLoader className="animate-spin text-primary-600 mr-2" />
                  <span className="text-secondary-500">Vérification...</span>
                </div>
              ) : formation.places_disponibles > 0 ? (
                <>
                  {horaires.length > 0 && (
                    <div className="mb-4">
                      <label className="label">Choisir une session</label>
                      <select
                        className="input"
                        value={selectedHoraire || ''}
                        onChange={(e) => setSelectedHoraire(e.target.value)}
                      >
                        <option value="">Sélectionner une date...</option>
                        {horaires.map(h => (
                          <option key={h.id} value={h.id}>
                            {formatDate(h.date_debut)} • {formatTime(h.heure_debut)} - {formatTime(h.heure_fin)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Détails de la session sélectionnée */}
                  {selectedHoraire && (
                    <div className="bg-primary-50 p-3 rounded-lg mb-4 text-sm">
                      {(() => {
                        const selected = horaires.find(h => h.id == selectedHoraire);
                        if (!selected) return null;
                        return (
                          <>
                            <p className="font-medium text-primary-800 mb-1">
                              <FiCalendar className="inline mr-1" />
                              {formatDate(selected.date_debut)}
                            </p>
                            <p className="text-primary-600">
                              <FiClock className="inline mr-1" />
                              {formatTime(selected.heure_debut)} - {formatTime(selected.heure_fin)}
                            </p>
                            {selected.date_fin && selected.date_fin !== selected.date_debut && (
                              <p className="text-primary-600 mt-1">
                                Jusqu'au {formatDate(selected.date_fin)}
                              </p>
                            )}
                            {selected.salle && (
                              <p className="text-primary-600 mt-1">
                                <FiMapPin className="inline mr-1" />
                                {selected.salle.nom}
                              </p>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}

                  <button
                    onClick={openPaymentModal}
                    disabled={inscriptionLoading || (horaires.length > 0 && !selectedHoraire)}
                    className="btn btn-primary w-full py-3 mb-4 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {inscriptionLoading ? (
                      <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mx-auto"></span>
                    ) : (
                      "S'inscrire maintenant"
                    )}
                  </button>

                  {horaires.length > 0 && !selectedHoraire && (
                    <p className="text-xs text-orange-600 text-center mb-4 flex items-center justify-center gap-1">
                      <FiAlertCircle /> Sélectionnez une session pour continuer
                    </p>
                  )}
                </>
              ) : (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg text-center mb-4">
                  <FiAlertCircle className="inline mr-2" />
                  Formation complète - Aucune place disponible
                </div>
              )}

              <ul className="space-y-3 text-sm text-secondary-600">
                <li className="flex items-center gap-2">
                  <FiCheck className="text-green-500" /> Accès aux supports de cours
                </li>
                <li className="flex items-center gap-2">
                  <FiCheck className="text-green-500" /> Certificat de réussite
                </li>
                <li className="flex items-center gap-2">
                  <FiCheck className="text-green-500" /> Assistance personnalisée
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Objectifs */}
            {formation.objectifs && formation.objectifs.length > 0 && (
              <div className="card">
                <h2 className="text-xl font-bold text-secondary-800 mb-4 flex items-center gap-2">
                  <FiStar className="text-primary-600" /> Objectifs de la formation
                </h2>
                <ul className="space-y-3">
                  {formation.objectifs.map((obj, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <FiCheck className="text-green-500 mt-1 flex-shrink-0" />
                      <span className="text-secondary-600">{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Programme */}
            {formation.programme && formation.programme.length > 0 && (
              <div className="card">
                <h2 className="text-xl font-bold text-secondary-800 mb-4 flex items-center gap-2">
                  <FiBook className="text-primary-600" /> Programme
                </h2>
                <div className="space-y-3">
                  {formation.programme.map((item, index) => (
                    <div key={index} className="flex items-center gap-4 p-3 bg-secondary-50 rounded-lg">
                      <span className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center font-semibold">
                        {index + 1}
                      </span>
                      <span className="text-secondary-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Prérequis */}
            {formation.prerequis && formation.prerequis.length > 0 && (
              <div className="card">
                <h2 className="text-xl font-bold text-secondary-800 mb-4">Prérequis</h2>
                <ul className="space-y-2">
                  {formation.prerequis.map((prereq, index) => (
                    <li key={index} className="flex items-center gap-2 text-secondary-600">
                      <span className="w-2 h-2 bg-primary-600 rounded-full"></span>
                      {prereq}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Sessions disponibles */}
            {horaires.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-secondary-800 mb-4 flex items-center gap-2">
                  <FiCalendar className="text-primary-600" /> Sessions disponibles
                </h3>
                <div className="space-y-3">
                  {horaires.map(horaire => (
                    <div 
                      key={horaire.id} 
                      className={`p-3 border rounded-lg text-sm cursor-pointer transition-all ${
                        selectedHoraire == horaire.id 
                          ? 'border-primary-500 bg-primary-50' 
                          : 'border-secondary-200 hover:border-primary-300'
                      }`}
                      onClick={() => setSelectedHoraire(horaire.id.toString())}
                    >
                      <p className="font-medium text-secondary-800">
                        {formatDate(horaire.date_debut)}
                      </p>
                      <p className="text-primary-600 font-medium">
                        {formatTime(horaire.heure_debut)} - {formatTime(horaire.heure_fin)}
                      </p>
                      {horaire.date_fin && horaire.date_fin !== horaire.date_debut && (
                        <p className="text-secondary-500 text-xs mt-1">
                          Jusqu'au {formatDate(horaire.date_fin)}
                        </p>
                      )}
                      {horaire.salle && (
                        <p className="text-secondary-500 flex items-center gap-1 mt-1">
                          <FiMapPin size={12} /> {horaire.salle.nom}
                        </p>
                      )}
                      {horaire.formateur?.user && (
                        <p className="text-secondary-500 flex items-center gap-1 mt-1">
                          <FiUser size={12} /> {horaire.formateur.user.prenom} {horaire.formateur.user.nom}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Informations */}
            <div className="card">
              <h3 className="font-semibold text-secondary-800 mb-4">Informations</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex justify-between">
                  <span className="text-secondary-500">Durée</span>
                  <span className="font-medium">{formation.duree_heures} heures</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-secondary-500">Niveau</span>
                  <span className="font-medium">{getNiveauLabel(formation.niveau)}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-secondary-500">Catégorie</span>
                  <span className="font-medium">{formation.categorie}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-secondary-500">Places</span>
                  <span className="font-medium">{formation.places_disponibles}/{formation.places_max}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de paiement multi-étapes */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            
            {/* Indicateur d'étapes */}
            <div className="flex items-center justify-center mb-6">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  paymentStep >= 1 ? 'bg-primary-600 text-white' : 'bg-secondary-200 text-secondary-500'
                }`}>
                  {paymentStep > 1 ? <FiCheck size={16} /> : '1'}
                </div>
                <div className={`w-12 h-1 ${paymentStep >= 2 ? 'bg-primary-600' : 'bg-secondary-200'}`}></div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  paymentStep >= 2 ? 'bg-primary-600 text-white' : 'bg-secondary-200 text-secondary-500'
                }`}>
                  {paymentStep > 2 ? <FiCheck size={16} /> : '2'}
                </div>
                <div className={`w-12 h-1 ${paymentStep >= 3 ? 'bg-primary-600' : 'bg-secondary-200'}`}></div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  paymentStep >= 3 ? 'bg-primary-600 text-white' : 'bg-secondary-200 text-secondary-500'
                }`}>
                  {paymentStep >= 3 ? <FiCheck size={16} /> : '3'}
                </div>
              </div>
            </div>

            {/* ÉTAPE 1: Choix du mode de paiement */}
            {paymentStep === 1 && (
              <>
                <h3 className="text-xl font-bold text-secondary-800 mb-2">
                  Choisir le mode de paiement
                </h3>
                <p className="text-secondary-500 mb-6">
                  Formation: <strong>{formation.titre}</strong>
                </p>

                {/* Résumé de la commande */}
                <div className="bg-secondary-50 p-4 rounded-lg mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-secondary-600">Formation</span>
                    <span className="font-medium text-secondary-800 text-right text-sm">{formation.titre}</span>
                  </div>
                  {selectedHoraire && (
                    <div className="flex justify-between items-center mb-2 text-sm">
                      <span className="text-secondary-600">Session</span>
                      <span className="text-secondary-700">
                        {(() => {
                          const selected = horaires.find(h => h.id == selectedHoraire);
                          if (!selected) return '';
                          const date = new Date(selected.date_debut);
                          return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
                        })()}
                      </span>
                    </div>
                  )}
                  <hr className="my-2 border-secondary-200" />
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-secondary-800">Total à payer</span>
                    <span className="text-xl font-bold text-primary-600">{formation.prix} €</span>
                  </div>
                </div>

                {/* Options de paiement */}
                <div className="space-y-3 mb-6">
                  <label 
                    className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      modePaiement === 'en_ligne' 
                        ? 'border-primary-500 bg-primary-50' 
                        : 'border-secondary-200 hover:border-primary-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="modePaiement"
                      value="en_ligne"
                      checked={modePaiement === 'en_ligne'}
                      onChange={(e) => setModePaiement(e.target.value)}
                      className="w-5 h-5 text-primary-600"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <FiCreditCard className="text-primary-600" size={20} />
                        <span className="font-semibold text-secondary-800">Paiement en ligne</span>
                      </div>
                      <p className="text-sm text-secondary-500 mt-1">
                        Payez maintenant par carte bancaire. Confirmation immédiate.
                      </p>
                    </div>
                  </label>

                  <label 
                    className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      modePaiement === 'sur_place' 
                        ? 'border-primary-500 bg-primary-50' 
                        : 'border-secondary-200 hover:border-primary-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="modePaiement"
                      value="sur_place"
                      checked={modePaiement === 'sur_place'}
                      onChange={(e) => setModePaiement(e.target.value)}
                      className="w-5 h-5 text-primary-600"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <FiDollarSign className="text-green-600" size={20} />
                        <span className="font-semibold text-secondary-800">Paiement sur place</span>
                      </div>
                      <p className="text-sm text-secondary-500 mt-1">
                        Payez le jour de la formation (espèces ou carte). Réservation confirmée.
                      </p>
                    </div>
                  </label>
                </div>

                {/* Boutons d'action */}
                <div className="flex gap-3">
                  <button
                    onClick={resetPaymentModal}
                    className="btn btn-secondary flex-1 py-3"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleInscription}
                    disabled={!modePaiement || inscriptionLoading}
                    className="btn btn-primary flex-1 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {inscriptionLoading ? (
                      <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mx-auto"></span>
                    ) : (
                      'Continuer'
                    )}
                  </button>
                </div>
              </>
            )}

            {/* ÉTAPE 2: Formulaire de paiement en ligne */}
            {paymentStep === 2 && (
              <>
                <h3 className="text-xl font-bold text-secondary-800 mb-2">
                  Paiement sécurisé
                </h3>
                <p className="text-secondary-500 mb-6 flex items-center gap-2">
                  <FiShield className="text-green-500" />
                  Vos données sont protégées
                </p>

                {/* Montant à payer */}
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6 text-center">
                  <p className="text-sm text-primary-600">Montant à payer</p>
                  <p className="text-3xl font-bold text-primary-700">{formation.prix} €</p>
                </div>

                {/* Formulaire de carte */}
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="label">Numéro de carte</label>
                    <div className="relative">
                      <input
                        type="text"
                        className="input pl-12"
                        placeholder="1234 5678 9012 3456"
                        value={cardInfo.numero}
                        onChange={(e) => setCardInfo({...cardInfo, numero: formatCardNumber(e.target.value)})}
                        maxLength={19}
                      />
                      <FiCreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-400" />
                    </div>
                  </div>

                  <div>
                    <label className="label">Nom sur la carte</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="JEAN DUPONT"
                      value={cardInfo.nom}
                      onChange={(e) => setCardInfo({...cardInfo, nom: e.target.value.toUpperCase()})}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Date d'expiration</label>
                      <input
                        type="text"
                        className="input"
                        placeholder="MM/AA"
                        value={cardInfo.expiration}
                        onChange={(e) => setCardInfo({...cardInfo, expiration: formatExpiration(e.target.value)})}
                        maxLength={5}
                      />
                    </div>
                    <div>
                      <label className="label">CVV</label>
                      <div className="relative">
                        <input
                          type="password"
                          className="input pl-10"
                          placeholder="•••"
                          value={cardInfo.cvv}
                          onChange={(e) => setCardInfo({...cardInfo, cvv: e.target.value.replace(/\D/g, '')})}
                          maxLength={4}
                        />
                        <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cartes acceptées */}
                <div className="flex items-center justify-center gap-4 mb-6 text-secondary-400">
                  <span className="text-xs">Cartes acceptées:</span>
                  <div className="flex gap-2">
                    <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold">VISA</div>
                    <div className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-bold">MC</div>
                    <div className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-bold">CB</div>
                  </div>
                </div>

                {/* Boutons d'action */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setPaymentStep(1)}
                    className="btn btn-secondary flex-1 py-3"
                    disabled={processingPayment}
                  >
                    Retour
                  </button>
                  <button
                    onClick={processOnlinePayment}
                    disabled={!isCardValid() || processingPayment}
                    className="btn btn-primary flex-1 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processingPayment ? (
                      <span className="flex items-center justify-center gap-2">
                        <FiLoader className="animate-spin" />
                        Traitement...
                      </span>
                    ) : (
                      `Payer ${formation.prix} €`
                    )}
                  </button>
                </div>

                <p className="text-xs text-secondary-400 text-center mt-4 flex items-center justify-center gap-1">
                  <FiLock size={12} />
                  Paiement sécurisé par cryptage SSL
                </p>
              </>
            )}

            {/* ÉTAPE 3: Confirmation de succès */}
            {paymentStep === 3 && (
              <div className="text-center py-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FiCheckCircle className="text-green-500" size={48} />
                </div>
                
                <h3 className="text-2xl font-bold text-secondary-800 mb-2">
                  {modePaiement === 'en_ligne' ? 'Paiement réussi !' : 'Inscription confirmée !'}
                </h3>
                
                <p className="text-secondary-500 mb-6">
                  {modePaiement === 'en_ligne' 
                    ? 'Votre paiement a été accepté et votre inscription est confirmée.'
                    : 'Votre place est réservée. N\'oubliez pas de régler sur place.'}
                </p>

                {/* Détails de la réservation */}
                <div className="bg-secondary-50 rounded-xl p-4 text-left mb-6">
                  <h4 className="font-semibold text-secondary-800 mb-3">Détails de votre inscription</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-secondary-500">Formation</span>
                      <span className="font-medium text-secondary-800">{formation.titre}</span>
                    </div>
                    {selectedHoraire && (
                      <div className="flex justify-between">
                        <span className="text-secondary-500">Date</span>
                        <span className="font-medium text-secondary-800">
                          {(() => {
                            const selected = horaires.find(h => h.id == selectedHoraire);
                            if (!selected) return '';
                            return formatDate(selected.date_debut);
                          })()}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-secondary-500">Montant</span>
                      <span className="font-medium text-secondary-800">{formation.prix} €</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-secondary-500">Paiement</span>
                      <span className={`font-medium ${modePaiement === 'en_ligne' ? 'text-green-600' : 'text-orange-600'}`}>
                        {modePaiement === 'en_ligne' ? '✓ Payé' : 'À payer sur place'}
                      </span>
                    </div>
                  </div>
                </div>

                {modePaiement === 'sur_place' && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-left">
                    <p className="text-yellow-800 text-sm flex items-start gap-2">
                      <FiAlertCircle className="flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Rappel :</strong> Vous devrez régler {formation.prix} € le jour de la formation. 
                        Moyens de paiement acceptés : espèces, carte bancaire, chèque.
                      </span>
                    </p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      resetPaymentModal();
                    }}
                    className="btn btn-secondary flex-1 py-3"
                  >
                    Fermer
                  </button>
                  <button
                    onClick={() => {
                      resetPaymentModal();
                      navigate('/user/inscriptions');
                    }}
                    className="btn btn-primary flex-1 py-3"
                  >
                    Voir mes inscriptions
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FormationDetail;
