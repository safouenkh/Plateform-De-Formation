import { useState, useEffect } from 'react';
import { paiementsAPI, formationsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { FiDollarSign, FiSearch, FiCheck, FiClock, FiX, FiDownload, FiRefreshCw } from 'react-icons/fi';

const AdminPaiements = () => {
  const [paiements, setPaiements] = useState([]);
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    complete: 0,
    enAttente: 0,
    echoue: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [paiementsRes, formationsRes] = await Promise.all([
        paiementsAPI.getAll(),
        formationsAPI.getAll()
      ]);
      const paiementsList = paiementsRes.data.data || paiementsRes.data || [];
      setPaiements(paiementsList);
      setFormations(formationsRes.data.data || formationsRes.data || []);
      
      // Calculate stats
      setStats({
        total: paiementsList.reduce((sum, p) => p.status === 'complete' ? sum + parseFloat(p.montant) : sum, 0),
        complete: paiementsList.filter(p => p.status === 'complete').length,
        enAttente: paiementsList.filter(p => p.status === 'en_attente').length,
        echoue: paiementsList.filter(p => p.status === 'echoue').length
      });
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await paiementsAPI.updateStatus(id, status);
      toast.success('Statut mis à jour');
      loadData();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'en_attente':
        return <span className="badge bg-yellow-100 text-yellow-800"><FiClock className="inline mr-1" /> En attente</span>;
      case 'complete':
        return <span className="badge badge-success"><FiCheck className="inline mr-1" /> Complété</span>;
      case 'echoue':
        return <span className="badge badge-danger"><FiX className="inline mr-1" /> Échoué</span>;
      case 'rembourse':
        return <span className="badge bg-purple-100 text-purple-800"><FiRefreshCw className="inline mr-1" /> Remboursé</span>;
      default:
        return <span className="badge badge-secondary">{status}</span>;
    }
  };

  const getMethodeLabel = (methode) => {
    switch (methode) {
      case 'carte': return 'Carte bancaire';
      case 'virement': return 'Virement';
      case 'especes': return 'Espèces';
      case 'cheque': return 'Chèque';
      default: return methode;
    }
  };

  const filteredPaiements = paiements.filter(p => {
    const matchSearch = `${p.inscription?.user?.nom} ${p.inscription?.user?.prenom} ${p.reference}`.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter ? p.status === statusFilter : true;
    return matchSearch && matchStatus;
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
        <h1 className="text-2xl font-bold text-secondary-800">Gestion des paiements</h1>
        <p className="text-secondary-500">{paiements.length} paiement(s)</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card bg-gradient-to-br from-green-50 to-green-100">
          <p className="text-sm text-green-600">Revenus totaux</p>
          <p className="text-2xl font-bold text-green-700">{stats.total.toLocaleString()} €</p>
        </div>
        <div className="card">
          <p className="text-sm text-secondary-500">Complétés</p>
          <p className="text-2xl font-bold text-secondary-800">{stats.complete}</p>
        </div>
        <div className="card">
          <p className="text-sm text-secondary-500">En attente</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.enAttente}</p>
        </div>
        <div className="card">
          <p className="text-sm text-secondary-500">Échoués</p>
          <p className="text-2xl font-bold text-red-600">{stats.echoue}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
          <input
            type="text"
            className="input pl-10"
            placeholder="Rechercher par utilisateur ou référence..."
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
          <option value="complete">Complété</option>
          <option value="echoue">Échoué</option>
          <option value="rembourse">Remboursé</option>
        </select>
      </div>

      {/* Table */}
      {filteredPaiements.length === 0 ? (
        <div className="card text-center py-12">
          <FiDollarSign className="mx-auto text-secondary-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-secondary-700 mb-2">Aucun paiement trouvé</h3>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary-50">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Référence</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Utilisateur</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Formation</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Montant</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Méthode</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Date</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Statut</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {filteredPaiements.map(paiement => (
                  <tr key={paiement.id} className="hover:bg-secondary-50">
                    <td className="px-4 py-4">
                      <code className="text-sm bg-secondary-100 px-2 py-1 rounded">{paiement.reference}</code>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-secondary-800">
                        {paiement.inscription?.user?.prenom} {paiement.inscription?.user?.nom}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-secondary-600">
                      {paiement.inscription?.formation?.titre}
                    </td>
                    <td className="px-4 py-4 font-semibold text-secondary-800">
                      {parseFloat(paiement.montant).toLocaleString()} €
                    </td>
                    <td className="px-4 py-4 text-secondary-600">
                      {getMethodeLabel(paiement.methode)}
                    </td>
                    <td className="px-4 py-4 text-secondary-600">
                      {formatDate(paiement.date_paiement || paiement.created_at)}
                    </td>
                    <td className="px-4 py-4">
                      {getStatusBadge(paiement.status)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        {paiement.status === 'en_attente' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(paiement.id, 'complete')}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                              title="Marquer comme payé"
                            >
                              <FiCheck size={18} />
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(paiement.id, 'echoue')}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                              title="Marquer comme échoué"
                            >
                              <FiX size={18} />
                            </button>
                          </>
                        )}
                        {paiement.status === 'complete' && (
                          <button
                            onClick={() => handleUpdateStatus(paiement.id, 'rembourse')}
                            className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg"
                            title="Rembourser"
                          >
                            <FiRefreshCw size={18} />
                          </button>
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

export default AdminPaiements;
