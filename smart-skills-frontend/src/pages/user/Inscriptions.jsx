import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { inscriptionsAPI, paiementsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { FiBook, FiCalendar, FiClock, FiCreditCard, FiX, FiEye, FiAward } from 'react-icons/fi';

const UserInscriptions = () => {
  const [inscriptions, setInscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInscription, setSelectedInscription] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState({
    methode_paiement: 'carte'
  });
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    loadInscriptions();
  }, []);

  const loadInscriptions = async () => {
    try {
      const response = await inscriptionsAPI.getMy();
      const result = response.data?.data;
      const data = result?.data || result || response.data || [];
      setInscriptions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement');
      setInscriptions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette inscription ?')) return;

    try {
      await inscriptionsAPI.delete(id);
      toast.success('Inscription annulée');
      loadInscriptions();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'annulation');
    }
  };

  const handlePayment = async () => {
    if (!selectedInscription) return;

    setPaymentLoading(true);
    try {
      await paiementsAPI.create({
        inscription_id: selectedInscription.id,
        montant: selectedInscription.formation?.prix,
        methode_paiement: paymentData.methode_paiement
      });
      toast.success('Paiement effectué avec succès !');
      setShowPaymentModal(false);
      setSelectedInscription(null);
      loadInscriptions();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors du paiement');
    } finally {
      setPaymentLoading(false);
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
        return 'En attente de paiement';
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
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-secondary-800">Mes inscriptions</h1>
          <p className="text-secondary-500">Gérez vos inscriptions aux formations</p>
        </div>
        <Link to="/formations" className="btn btn-primary">
          Nouvelle inscription
        </Link>
      </div>

      {inscriptions.length === 0 ? (
        <div className="card text-center py-12">
          <FiBook className="mx-auto text-secondary-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-secondary-700 mb-2">
            Aucune inscription
          </h3>
          <p className="text-secondary-500 mb-4">
            Vous n'êtes inscrit à aucune formation pour le moment
          </p>
          <Link to="/formations" className="btn btn-primary">
            Découvrir les formations
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {inscriptions.map(inscription => (
            <div key={inscription.id} className="card">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-secondary-800">
                      {inscription.formation?.titre}
                    </h3>
                    <span className={`badge ${getStatutColor(inscription.statut)}`}>
                      {getStatutLabel(inscription.statut)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-secondary-500">
                    <span className="flex items-center gap-1">
                      <FiCalendar /> Inscrit le {new Date(inscription.created_at).toLocaleDateString('fr-FR')}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiCreditCard /> {inscription.formation?.prix} €
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/formations/${inscription.formation_id}`}
                    className="btn btn-secondary text-sm flex items-center gap-1"
                  >
                    <FiEye /> Voir
                  </Link>

                  {inscription.statut === 'en_attente' && (
                    <>
                      <button
                        onClick={() => {
                          setSelectedInscription(inscription);
                          setShowPaymentModal(true);
                        }}
                        className="btn btn-primary text-sm flex items-center gap-1"
                      >
                        <FiCreditCard /> Payer
                      </button>
                      <button
                        onClick={() => handleCancel(inscription.id)}
                        className="btn btn-danger text-sm flex items-center gap-1"
                      >
                        <FiX /> Annuler
                      </button>
                    </>
                  )}
                  {inscription.certificat_path && (
                    <a
                      href={inscription.certificat_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary text-sm py-2 px-4 flex items-center justify-center gap-2"
                    >
                      <FiAward size={18} /> Voir mon Certificat
                    </a>
                  )}
                </div>
              </div>

              {/* Horaire info */}
              {inscription.horaire && (
                <div className="mt-4 pt-4 border-t border-secondary-100">
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div className="flex items-center gap-1 text-secondary-700">
                      <FiCalendar className="text-primary-600" />
                      <span className="font-medium">
                        {new Date(inscription.horaire.date_debut).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-secondary-700">
                      <FiClock className="text-primary-600" />
                      <span className="font-medium">
                        {inscription.horaire.heure_debut.split(':').slice(0, 2).join(':')} - {inscription.horaire.heure_fin.split(':').slice(0, 2).join(':')}
                      </span>
                    </div>
                    {inscription.horaire.salle && (
                      <div className="flex items-center gap-1 text-secondary-700">
                        <FiBook className="text-primary-600" />
                        <span className="font-medium">{inscription.horaire.salle.nom}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedInscription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-fadeIn">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-secondary-800">Paiement</h2>
              <button
                onClick={() => {
                  setShowPaymentModal(false);
                  setSelectedInscription(null);
                }}
                className="text-secondary-400 hover:text-secondary-600"
              >
                <FiX size={24} />
              </button>
            </div>

            <div className="mb-6">
              <p className="text-secondary-600 mb-2">Formation: <strong>{selectedInscription.formation?.titre}</strong></p>
              <p className="text-2xl font-bold text-primary-600">{selectedInscription.formation?.prix} €</p>
            </div>

            <div className="mb-6">
              <label className="label">Mode de paiement</label>
              <select
                className="input"
                value={paymentData.methode_paiement}
                onChange={(e) => setPaymentData({ ...paymentData, methode_paiement: e.target.value })}
              >
                <option value="carte">Carte bancaire</option>
                <option value="virement">Virement bancaire</option>
                <option value="especes">Espèces</option>
                <option value="cheque">Chèque</option>
              </select>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowPaymentModal(false);
                  setSelectedInscription(null);
                }}
                className="btn btn-secondary flex-1"
              >
                Annuler
              </button>
              <button
                onClick={handlePayment}
                disabled={paymentLoading}
                className="btn btn-primary flex-1"
              >
                {paymentLoading ? (
                  <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mx-auto"></span>
                ) : (
                  'Confirmer le paiement'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserInscriptions;
