import { useState, useEffect } from 'react';
import { sallesAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { FiMapPin, FiSearch, FiEdit, FiTrash2, FiPlus, FiX } from 'react-icons/fi';

const AdminSalles = () => {
  const [salles, setSalles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSalle, setEditingSalle] = useState(null);
  const [formData, setFormData] = useState({
    nom: '', capacite: '', equipements: '', adresse: '', description: ''
  });
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    loadSalles();
  }, []);

  const loadSalles = async () => {
    try {
      const response = await sallesAPI.getAll();
      const data = response.data?.data || response.data || [];
      setSalles(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement');
      setSalles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (salle) => {
    try {
      await sallesAPI.update(salle.id, { is_active: !salle.is_active });
      toast.success(salle.is_active ? 'Salle désactivée' : 'Salle activée');
      loadSalles();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette salle ?')) return;

    try {
      await sallesAPI.delete(id);
      toast.success('Salle supprimée');
      loadSalles();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const handleOpenModal = (salle = null) => {
    if (salle) {
      setEditingSalle(salle);
      setFormData({
        nom: salle.nom,
        capacite: salle.capacite,
        equipements: Array.isArray(salle.equipements) ? salle.equipements.join(', ') : '',
        adresse: salle.adresse || '',
        description: salle.description || ''
      });
    } else {
      setEditingSalle(null);
      setFormData({ nom: '', capacite: '', equipements: '', adresse: '', description: '' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const data = {
        ...formData,
        equipements: formData.equipements ? formData.equipements.split(',').map(e => e.trim()).filter(Boolean) : []
      };

      if (editingSalle) {
        await sallesAPI.update(editingSalle.id, data);
        toast.success('Salle mise à jour');
      } else {
        await sallesAPI.create(data);
        toast.success('Salle créée');
      }
      setShowModal(false);
      loadSalles();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setFormLoading(false);
    }
  };

  const filteredSalles = salles.filter(s =>
    s.nom.toLowerCase().includes(search.toLowerCase()) ||
    (s.adresse && s.adresse.toLowerCase().includes(search.toLowerCase()))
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
          <h1 className="text-2xl font-bold text-secondary-800">Gestion des salles</h1>
          <p className="text-secondary-500">{salles.length} salle(s)</p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn btn-primary flex items-center gap-2">
          <FiPlus /> Nouvelle salle
        </button>
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
          <input
            type="text"
            className="input pl-10"
            placeholder="Rechercher une salle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Grid */}
      {filteredSalles.length === 0 ? (
        <div className="card text-center py-12">
          <FiMapPin className="mx-auto text-secondary-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-secondary-700 mb-2">Aucune salle trouvée</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSalles.map(salle => (
            <div key={salle.id} className="card">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                    <FiMapPin className="text-primary-600" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-secondary-800">{salle.nom}</h3>
                    <p className="text-sm text-secondary-500">{salle.capacite} places</p>
                  </div>
                </div>
                <button
                  onClick={() => handleToggleActive(salle)}
                  className={`badge cursor-pointer ${salle.is_active ? 'badge-success' : 'badge-danger'}`}
                >
                  {salle.is_active ? 'Active' : 'Inactive'}
                </button>
              </div>

              {salle.adresse && (
                <p className="text-sm text-secondary-600 mb-2">{salle.adresse}</p>
              )}

              {salle.equipements && salle.equipements.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {salle.equipements.map((equip, idx) => (
                    <span key={idx} className="text-xs bg-secondary-100 text-secondary-600 px-2 py-1 rounded">
                      {equip}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t border-secondary-100">
                <button
                  onClick={() => handleOpenModal(salle)}
                  className="p-2 text-secondary-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  <FiEdit size={18} />
                </button>
                <button
                  onClick={() => handleDelete(salle.id)}
                  className="p-2 text-secondary-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-fadeIn">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-secondary-800">
                {editingSalle ? 'Modifier la salle' : 'Nouvelle salle'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-secondary-400 hover:text-secondary-600">
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Nom</label>
                <input
                  type="text"
                  className="input"
                  required
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Capacité</label>
                <input
                  type="number"
                  className="input"
                  required
                  min="1"
                  value={formData.capacite}
                  onChange={(e) => setFormData({ ...formData, capacite: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Adresse</label>
                <input
                  type="text"
                  className="input"
                  value={formData.adresse}
                  onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Équipements (séparés par des virgules)</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Vidéoprojecteur, Tableau blanc, Wi-Fi"
                  value={formData.equipements}
                  onChange={(e) => setFormData({ ...formData, equipements: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Description</label>
                <textarea
                  rows={3}
                  className="input"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">
                  Annuler
                </button>
                <button type="submit" disabled={formLoading} className="btn btn-primary flex-1">
                  {formLoading ? (
                    <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mx-auto"></span>
                  ) : (
                    editingSalle ? 'Mettre à jour' : 'Créer'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSalles;
