import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formationsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit, FiTrash2, FiEye, FiBook, FiSearch } from 'react-icons/fi';

const AdminFormations = () => {
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadFormations();
  }, []);

  const loadFormations = async () => {
    try {
      const response = await formationsAPI.getAll();
      const data = response.data?.data || response.data || [];
      setFormations(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement');
      setFormations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette formation ?')) return;

    try {
      await formationsAPI.delete(id);
      toast.success('Formation supprimée');
      loadFormations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const handleToggleActive = async (formation) => {
    try {
      await formationsAPI.update(formation.id, { is_active: !formation.is_active });
      toast.success(formation.is_active ? 'Formation désactivée' : 'Formation activée');
      loadFormations();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const getNiveauColor = (niveau) => {
    switch (niveau) {
      case 'debutant': return 'bg-green-100 text-green-800';
      case 'intermediaire': return 'bg-yellow-100 text-yellow-800';
      case 'avance': return 'bg-red-100 text-red-800';
      default: return 'bg-secondary-100 text-secondary-800';
    }
  };

  const getNiveauLabel = (niveau) => {
    switch (niveau) {
      case 'debutant': return 'Débutant';
      case 'intermediaire': return 'Intermédiaire';
      case 'avance': return 'Avancé';
      default: return niveau;
    }
  };

  const filteredFormations = formations.filter(f =>
    f.titre.toLowerCase().includes(search.toLowerCase()) ||
    f.categorie.toLowerCase().includes(search.toLowerCase())
  );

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
          <h1 className="text-2xl font-bold text-secondary-800">Gestion des formations</h1>
          <p className="text-secondary-500">{formations.length} formation(s)</p>
        </div>
        <Link to="/admin/formations/new" className="btn btn-primary flex items-center gap-2">
          <FiPlus /> Nouvelle formation
        </Link>
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
          <input
            type="text"
            className="input pl-10"
            placeholder="Rechercher une formation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      {filteredFormations.length === 0 ? (
        <div className="card text-center py-12">
          <FiBook className="mx-auto text-secondary-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-secondary-700 mb-2">
            Aucune formation trouvée
          </h3>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary-50">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Formation</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Catégorie</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Niveau</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Prix</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Places</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Statut</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-secondary-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {filteredFormations.map(formation => (
                  <tr key={formation.id} className="hover:bg-secondary-50">
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-medium text-secondary-800">{formation.titre}</p>
                        <p className="text-sm text-secondary-500">{formation.duree_heures}h</p>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="badge badge-secondary">{formation.categorie}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`badge ${getNiveauColor(formation.niveau)}`}>
                        {getNiveauLabel(formation.niveau)}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-medium text-secondary-800">
                      {formation.prix} €
                    </td>
                    <td className="px-4 py-4 text-secondary-600">
                      {formation.places_disponibles}/{formation.places_max}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => handleToggleActive(formation)}
                        className={`badge cursor-pointer ${formation.is_active ? 'badge-success' : 'badge-danger'}`}
                      >
                        {formation.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/formations/${formation.id}`}
                          className="p-2 text-secondary-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
                          title="Voir"
                        >
                          <FiEye size={18} />
                        </Link>
                        <Link
                          to={`/admin/formations/${formation.id}/edit`}
                          className="p-2 text-secondary-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="Modifier"
                        >
                          <FiEdit size={18} />
                        </Link>
                        <button
                          onClick={() => handleDelete(formation.id)}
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

export default AdminFormations;
