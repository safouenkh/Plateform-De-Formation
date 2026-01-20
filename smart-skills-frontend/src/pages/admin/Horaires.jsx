import { useState, useEffect } from 'react';
import { horairesAPI, formationsAPI, sallesAPI, formateursAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { FiCalendar, FiSearch, FiEdit, FiTrash2, FiPlus, FiX, FiClock, FiMapPin, FiUser } from 'react-icons/fi';

const AdminHoraires = () => {
  const [horaires, setHoraires] = useState([]);
  const [formations, setFormations] = useState([]);
  const [salles, setSalles] = useState([]);
  const [formateurs, setFormateurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formationFilter, setFormationFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingHoraire, setEditingHoraire] = useState(null);
  const [formData, setFormData] = useState({
    formation_id: '', salle_id: '', formateur_id: '', date: '', heure_debut: '', heure_fin: ''
  });
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [horairesRes, formationsRes, sallesRes, formateursRes] = await Promise.all([
        horairesAPI.getAll(),
        formationsAPI.getAll(),
        sallesAPI.getAll(),
        formateursAPI.getAll()
      ]);
      const horairesData = horairesRes.data?.data || horairesRes.data || [];
      const formationsData = formationsRes.data?.data || formationsRes.data || [];
      const sallesData = sallesRes.data?.data || sallesRes.data || [];
      const formateursData = formateursRes.data?.data || formateursRes.data || [];
      
      setHoraires(Array.isArray(horairesData) ? horairesData : []);
      setFormations(Array.isArray(formationsData) ? formationsData : []);
      setSalles(Array.isArray(sallesData) ? sallesData : []);
      setFormateurs(Array.isArray(formateursData) ? formateursData : []);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement');
      setHoraires([]);
      setFormations([]);
      setSalles([]);
      setFormateurs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet horaire ?')) return;

    try {
      await horairesAPI.delete(id);
      toast.success('Horaire supprimé');
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const handleOpenModal = (horaire = null) => {
    if (horaire) {
      setEditingHoraire(horaire);
      setFormData({
        formation_id: horaire.formation_id,
        salle_id: horaire.salle_id,
        formateur_id: horaire.formateur_id,
        date: horaire.date,
        heure_debut: horaire.heure_debut,
        heure_fin: horaire.heure_fin
      });
    } else {
      setEditingHoraire(null);
      setFormData({
        formation_id: '', salle_id: '', formateur_id: '', date: '', heure_debut: '', heure_fin: ''
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      if (editingHoraire) {
        await horairesAPI.update(editingHoraire.id, formData);
        toast.success('Horaire mis à jour');
      } else {
        await horairesAPI.create(formData);
        toast.success('Horaire créé');
      }
      setShowModal(false);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setFormLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  };

  const formatTime = (time) => {
    return time.substring(0, 5);
  };

  const filteredHoraires = horaires.filter(h =>
    formationFilter ? h.formation_id == formationFilter : true
  ).sort((a, b) => new Date(a.date) - new Date(b.date));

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
          <h1 className="text-2xl font-bold text-secondary-800">Gestion des horaires</h1>
          <p className="text-secondary-500">{horaires.length} horaire(s)</p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn btn-primary flex items-center gap-2">
          <FiPlus /> Nouvel horaire
        </button>
      </div>

      {/* Filter */}
      <div className="card">
        <select
          className="input"
          value={formationFilter}
          onChange={(e) => setFormationFilter(e.target.value)}
        >
          <option value="">Toutes les formations</option>
          {formations.map(f => (
            <option key={f.id} value={f.id}>{f.titre}</option>
          ))}
        </select>
      </div>

      {/* List */}
      {filteredHoraires.length === 0 ? (
        <div className="card text-center py-12">
          <FiCalendar className="mx-auto text-secondary-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-secondary-700 mb-2">Aucun horaire trouvé</h3>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHoraires.map(horaire => (
            <div key={horaire.id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-primary-100 rounded-xl flex flex-col items-center justify-center">
                  <span className="text-xs text-primary-600 uppercase">
                    {new Date(horaire.date).toLocaleDateString('fr-FR', { month: 'short' })}
                  </span>
                  <span className="text-lg font-bold text-primary-700">
                    {new Date(horaire.date).getDate()}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-secondary-800">
                    {horaire.formation?.titre || formations.find(f => f.id === horaire.formation_id)?.titre || 'Formation'}
                  </h3>
                  <div className="flex flex-wrap gap-4 text-sm text-secondary-500 mt-1">
                    <span className="flex items-center gap-1">
                      <FiClock size={14} />
                      {formatTime(horaire.heure_debut)} - {formatTime(horaire.heure_fin)}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiMapPin size={14} />
                      {horaire.salle?.nom || salles.find(s => s.id === horaire.salle_id)?.nom || 'Salle'}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiUser size={14} />
                      {horaire.formateur?.user?.prenom || 'Formateur'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenModal(horaire)}
                  className="p-2 text-secondary-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  <FiEdit size={18} />
                </button>
                <button
                  onClick={() => handleDelete(horaire.id)}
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
                {editingHoraire ? 'Modifier l\'horaire' : 'Nouvel horaire'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-secondary-400 hover:text-secondary-600">
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Formation</label>
                <select
                  className="input"
                  required
                  value={formData.formation_id}
                  onChange={(e) => setFormData({ ...formData, formation_id: e.target.value })}
                >
                  <option value="">Sélectionner...</option>
                  {formations.map(f => (
                    <option key={f.id} value={f.id}>{f.titre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Salle</label>
                <select
                  className="input"
                  required
                  value={formData.salle_id}
                  onChange={(e) => setFormData({ ...formData, salle_id: e.target.value })}
                >
                  <option value="">Sélectionner...</option>
                  {salles.filter(s => s.is_active).map(s => (
                    <option key={s.id} value={s.id}>{s.nom} ({s.capacite} places)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Formateur</label>
                <select
                  className="input"
                  required
                  value={formData.formateur_id}
                  onChange={(e) => setFormData({ ...formData, formateur_id: e.target.value })}
                >
                  <option value="">Sélectionner...</option>
                  {formateurs.map(f => (
                    <option key={f.id} value={f.id}>{f.user?.prenom} {f.user?.nom}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Date</label>
                <input
                  type="date"
                  className="input"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Heure début</label>
                  <input
                    type="time"
                    className="input"
                    required
                    value={formData.heure_debut}
                    onChange={(e) => setFormData({ ...formData, heure_debut: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Heure fin</label>
                  <input
                    type="time"
                    className="input"
                    required
                    value={formData.heure_fin}
                    onChange={(e) => setFormData({ ...formData, heure_fin: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">
                  Annuler
                </button>
                <button type="submit" disabled={formLoading} className="btn btn-primary flex-1">
                  {formLoading ? (
                    <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mx-auto"></span>
                  ) : (
                    editingHoraire ? 'Mettre à jour' : 'Créer'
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

export default AdminHoraires;
