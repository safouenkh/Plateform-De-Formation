import { useState, useEffect } from 'react';
import { inscriptionsAPI, formationsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { FiFileText, FiSearch, FiCheck, FiX, FiClock, FiAlertCircle, FiTrash2 } from 'react-icons/fi';

const AdminInscriptions = () => {
  const [inscriptions, setInscriptions] = useState([]);
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formationFilter, setFormationFilter] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [inscRes, formRes] = await Promise.all([
        inscriptionsAPI.getAll(),
        formationsAPI.getAll()
      ]);
      const inscData = inscRes.data?.data || inscRes.data || [];
      const formData = formRes.data?.data || formRes.data || [];
      setInscriptions(Array.isArray(inscData) ? inscData : []);
      setFormations(Array.isArray(formData) ? formData : []);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement');
      setInscriptions([]);
      setFormations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await inscriptionsAPI.updateStatus(id, status);
      toast.success('Statut mis à jour');
      loadData();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette inscription ?')) return;

    try {
      await inscriptionsAPI.delete(id);
      toast.success('Inscription supprimée');
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'en_attente':
        return <span className="badge bg-yellow-100 text-yellow-800"><FiClock className="inline mr-1" /> En attente</span>;
      case 'confirmee':
        return <span className="badge badge-success"><FiCheck className="inline mr-1" /> Confirmée</span>;
      case 'annulee':
        return <span className="badge badge-danger"><FiX className="inline mr-1" /> Annulée</span>;
      case 'terminee':
        return <span className="badge bg-blue-100 text-blue-800"><FiCheck className="inline mr-1" /> Terminée</span>;
      default:
        return <span className="badge badge-secondary">{status}</span>;
    }
  };

  const filteredInscriptions = inscriptions.filter(i => {
    const matchSearch = `${i.user?.nom} ${i.user?.prenom} ${i.user?.email}`.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter ? i.status === statusFilter : true;
    const matchFormation = formationFilter ? i.formation_id == formationFilter : true;
    return matchSearch && matchStatus && matchFormation;
  });

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('fr-FR');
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
      <div>
        <h1 className="text-2xl font-bold text-secondary-800">Gestion des inscriptions</h1>
        <p className="text-secondary-500">{inscriptions.length} inscription(s)</p>
      </div>

      {/* Filters */}
      <div className="card flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
          <input
            type="text"
            className="input pl-10"
            placeholder="Rechercher un utilisateur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">Tous les statuts</option>
          <option value="en_attente">En attente</option>
          <option value="confirmee">Confirmée</option>
          <option value="annulee">Annulée</option>
          <option value="terminee">Terminée</option>
        </select>
        <select
          className="input w-auto"
          value={formationFilter}
          onChange={(e) => setFormationFilter(e.target.value)}
        >
          <option value="">Toutes les formations</option>
          {formations.map(f => (
            <option key={f.id} value={f.id}>{f.titre}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      {filteredInscriptions.length === 0 ? (
        <div className="card text-center py-12">
          <FiFileText className="mx-auto text-secondary-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-secondary-700 mb-2">Aucune inscription trouvée</h3>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary-50">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Utilisateur</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Formation</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Date</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Paiement</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Statut</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {filteredInscriptions.map(inscription => (
                  <tr key={inscription.id} className="hover:bg-secondary-50">
                    <td className="px-4 py-4">
                      <p className="font-medium text-secondary-800">
                        {inscription.user?.prenom} {inscription.user?.nom}
                      </p>
                      <p className="text-sm text-secondary-500">{inscription.user?.email}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-secondary-800">{inscription.formation?.titre}</p>
                    </td>
                    <td className="px-4 py-4 text-secondary-600">
                      {formatDate(inscription.date_inscription)}
                    </td>
                    <td className="px-4 py-4">
                      {inscription.paiement ? (
                        <span className={`badge ${inscription.paiement.status === 'complete' ? 'badge-success' : 'bg-yellow-100 text-yellow-800'}`}>
                          {inscription.paiement.status === 'complete' ? 'Payé' : 'En attente'}
                        </span>
                      ) : (
                        <span className="badge badge-danger">Non payé</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {getStatusBadge(inscription.status)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        {inscription.status === 'en_attente' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(inscription.id, 'confirmee')}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                              title="Confirmer"
                            >
                              <FiCheck size={18} />
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(inscription.id, 'annulee')}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                              title="Annuler"
                            >
                              <FiX size={18} />
                            </button>
                          </>
                        )}
                        {inscription.status === 'confirmee' && (
                          <button
                            onClick={() => handleUpdateStatus(inscription.id, 'terminee')}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="Marquer terminée"
                          >
                            <FiCheck size={18} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(inscription.id)}
                          className="p-2 text-secondary-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          title="Supprimer"
                        >
                          <FiTrash2 size={18} />
                        </button>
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

export default AdminInscriptions;
