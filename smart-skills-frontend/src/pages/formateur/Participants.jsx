import { useState, useEffect } from 'react';
import { inscriptionsAPI, certificatsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { FiUsers, FiAward, FiMail, FiCheck, FiX } from 'react-icons/fi';

const FormateurParticipants = () => {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadParticipants();
  }, []);

  const loadParticipants = async () => {
    try {
      const response = await inscriptionsAPI.getAll({ as_formateur: true });
      const data = response.data?.data || response.data || [];
      setParticipants(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erreur:', error);
      setParticipants([]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCertificat = async (inscriptionId) => {
    try {
      await certificatsAPI.create(inscriptionId);
      toast.success('Certificat généré avec succès !');
      loadParticipants();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la génération');
    }
  };

  const handleUpdateStatus = async (inscriptionId, newStatus) => {
    try {
      await inscriptionsAPI.updateStatus(inscriptionId, newStatus);
      toast.success('Statut mis à jour');
      loadParticipants();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const [uploadingId, setUploadingId] = useState(null);

  const handleCertificatUpload = async (inscriptionId, file) => {
    if (!file) return;

    setUploadingId(inscriptionId);
    try {
      await inscriptionsAPI.uploadCertificat(inscriptionId, file);
      toast.success('Certificat téléversé avec succès !');
      loadParticipants();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors du téléversement');
    } finally {
      setUploadingId(null);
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
      case 'confirmee': return 'En cours';
      case 'en_attente': return 'En attente';
      case 'annulee': return 'Annulée';
      case 'terminee': return 'Terminée';
      default: return statut;
    }
  };

  const filteredParticipants = participants.filter(p => {
    if (filter === 'all') return true;
    return p.statut === filter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-800">Mes participants</h1>
          <p className="text-secondary-500">Gérez vos participants et délivrez les certificats</p>
        </div>
        <select
          className="input w-auto"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">Tous les statuts</option>
          <option value="confirmee">En cours</option>
          <option value="terminee">Terminées</option>
          <option value="en_attente">En attente</option>
        </select>
      </div>

      {filteredParticipants.length === 0 ? (
        <div className="card text-center py-12">
          <FiUsers className="mx-auto text-secondary-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-secondary-700 mb-2">
            Aucun participant
          </h3>
          <p className="text-secondary-500">
            {filter === 'all'
              ? "Vous n'avez pas encore de participants"
              : "Aucun participant avec ce statut"
            }
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary-50">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Participant</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Formation</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Statut</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Date inscription</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {filteredParticipants.map(inscription => (
                  <tr key={inscription.id} className="hover:bg-secondary-50">
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-medium text-secondary-800">
                          {inscription.user?.prenom} {inscription.user?.nom}
                        </p>
                        <p className="text-sm text-secondary-500 flex items-center gap-1">
                          <FiMail size={12} /> {inscription.user?.email}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-secondary-600">
                      {inscription.formation?.titre}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`badge ${getStatutColor(inscription.statut)}`}>
                        {getStatutLabel(inscription.statut)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-secondary-600">
                      {new Date(inscription.created_at).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        {inscription.statut === 'confirmee' && (
                          <button
                            onClick={() => handleUpdateStatus(inscription.id, 'terminee')}
                            className="btn btn-success text-xs py-1 px-2 flex items-center gap-1"
                            title="Marquer comme terminée"
                          >
                            <FiCheck size={14} /> Terminer
                          </button>
                        )}
                        {inscription.statut === 'terminee' && (
                          <div className="flex flex-col gap-1">
                            {!inscription.certificat_path ? (
                              <>
                                <input
                                  type="file"
                                  id={`cert-upload-${inscription.id}`}
                                  className="hidden"
                                  accept=".pdf,.jpg,.jpeg,.png"
                                  onChange={(e) => handleCertificatUpload(inscription.id, e.target.files[0])}
                                />
                                <button
                                  onClick={() => document.getElementById(`cert-upload-${inscription.id}`).click()}
                                  disabled={uploadingId === inscription.id}
                                  className="btn btn-primary text-xs py-1 px-2 flex items-center gap-1"
                                  title="Téléverser le certificat numérisé"
                                >
                                  {uploadingId === inscription.id ? (
                                    <div className="animate-spin h-3 w-3 border-b-2 border-white rounded-full"></div>
                                  ) : (
                                    <FiAward size={14} />
                                  )}
                                  Délivrer Certificat
                                </button>
                              </>
                            ) : (
                              <div className="flex flex-col gap-1">
                                <span className="badge badge-success flex items-center gap-1 text-[10px]">
                                  <FiAward size={10} /> Certificat numérisé
                                </span>
                                <a
                                  href={inscription.certificat_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-primary-600 hover:text-primary-700 underline"
                                >
                                  Voir le fichier
                                </a>
                                <button
                                  onClick={() => document.getElementById(`cert-upload-${inscription.id}`).click()}
                                  className="text-[10px] text-secondary-500 hover:text-secondary-700"
                                >
                                  Remplacer
                                </button>
                                <input
                                  type="file"
                                  id={`cert-upload-${inscription.id}`}
                                  className="hidden"
                                  accept=".pdf,.jpg,.jpeg,.png"
                                  onChange={(e) => handleCertificatUpload(inscription.id, e.target.files[0])}
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormateurParticipants;
