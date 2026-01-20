import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { formationsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiSave } from 'react-icons/fi';

const AdminFormationForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEdit);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm({
    defaultValues: {
      titre: '',
      description: '',
      categorie: '',
      niveau: 'debutant',
      duree_heures: '',
      prix: '',
      places_max: '',
      prerequis: '',
      objectifs: '',
      programme: '',
      is_active: true,
      is_featured: false
    }
  });

  useEffect(() => {
    if (isEdit) {
      loadFormation();
    }
  }, [id]);

  const loadFormation = async () => {
    try {
      const response = await formationsAPI.getById(id);
      const formation = response.data?.data || response.data;
      
      if (!formation) {
        throw new Error('Formation non trouvée');
      }
      
      Object.keys(formation).forEach(key => {
        if (key === 'prerequis' || key === 'objectifs' || key === 'programme') {
          setValue(key, Array.isArray(formation[key]) ? formation[key].join('\n') : '');
        } else {
          setValue(key, formation[key]);
        }
      });
    } catch (error) {
      toast.error('Formation non trouvée');
      navigate('/admin/formations');
    } finally {
      setInitialLoading(false);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    
    // Convertir les champs texte en tableaux
    const formData = {
      ...data,
      prerequis: data.prerequis ? data.prerequis.split('\n').filter(Boolean) : [],
      objectifs: data.objectifs ? data.objectifs.split('\n').filter(Boolean) : [],
      programme: data.programme ? data.programme.split('\n').filter(Boolean) : [],
      places_disponibles: isEdit ? undefined : data.places_max
    };

    try {
      if (isEdit) {
        await formationsAPI.update(id, formData);
        toast.success('Formation mise à jour');
      } else {
        await formationsAPI.create(formData);
        toast.success('Formation créée');
      }
      navigate('/admin/formations');
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de l\'enregistrement';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    'HTML/CSS', 'JavaScript', 'React', 'Vue.js', 'Angular',
    'PHP', 'Laravel', 'Node.js', 'Python', 'SQL',
    'TypeScript', 'Full Stack', 'Git', 'DevOps', 'Autre'
  ];

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/formations')}
          className="p-2 text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 rounded-lg"
        >
          <FiArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-secondary-800">
            {isEdit ? 'Modifier la formation' : 'Nouvelle formation'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Informations de base */}
        <div className="card">
          <h2 className="text-lg font-semibold text-secondary-800 mb-4">Informations générales</h2>
          
          <div className="space-y-4">
            <div>
              <label className="label">Titre *</label>
              <input
                type="text"
                className={`input ${errors.titre ? 'input-error' : ''}`}
                {...register('titre', { required: 'Le titre est obligatoire' })}
              />
              {errors.titre && <p className="text-red-500 text-sm mt-1">{errors.titre.message}</p>}
            </div>

            <div>
              <label className="label">Description *</label>
              <textarea
                rows={4}
                className={`input ${errors.description ? 'input-error' : ''}`}
                {...register('description', { required: 'La description est obligatoire' })}
              />
              {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Catégorie *</label>
                <select
                  className={`input ${errors.categorie ? 'input-error' : ''}`}
                  {...register('categorie', { required: 'La catégorie est obligatoire' })}
                >
                  <option value="">Sélectionner...</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.categorie && <p className="text-red-500 text-sm mt-1">{errors.categorie.message}</p>}
              </div>

              <div>
                <label className="label">Niveau *</label>
                <select
                  className="input"
                  {...register('niveau', { required: true })}
                >
                  <option value="debutant">Débutant</option>
                  <option value="intermediaire">Intermédiaire</option>
                  <option value="avance">Avancé</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="label">Durée (heures) *</label>
                <input
                  type="number"
                  className={`input ${errors.duree_heures ? 'input-error' : ''}`}
                  {...register('duree_heures', { 
                    required: 'La durée est obligatoire',
                    min: { value: 1, message: 'Minimum 1 heure' }
                  })}
                />
                {errors.duree_heures && <p className="text-red-500 text-sm mt-1">{errors.duree_heures.message}</p>}
              </div>

              <div>
                <label className="label">Prix (€) *</label>
                <input
                  type="number"
                  step="0.01"
                  className={`input ${errors.prix ? 'input-error' : ''}`}
                  {...register('prix', { 
                    required: 'Le prix est obligatoire',
                    min: { value: 0, message: 'Le prix ne peut pas être négatif' }
                  })}
                />
                {errors.prix && <p className="text-red-500 text-sm mt-1">{errors.prix.message}</p>}
              </div>

              <div>
                <label className="label">Places max *</label>
                <input
                  type="number"
                  className={`input ${errors.places_max ? 'input-error' : ''}`}
                  {...register('places_max', { 
                    required: 'Le nombre de places est obligatoire',
                    min: { value: 1, message: 'Minimum 1 place' }
                  })}
                />
                {errors.places_max && <p className="text-red-500 text-sm mt-1">{errors.places_max.message}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Contenu pédagogique */}
        <div className="card">
          <h2 className="text-lg font-semibold text-secondary-800 mb-4">Contenu pédagogique</h2>
          
          <div className="space-y-4">
            <div>
              <label className="label">Prérequis (un par ligne)</label>
              <textarea
                rows={3}
                className="input"
                placeholder="Connaissance de HTML&#10;Notions de JavaScript"
                {...register('prerequis')}
              />
            </div>

            <div>
              <label className="label">Objectifs (un par ligne)</label>
              <textarea
                rows={4}
                className="input"
                placeholder="Maîtriser les bases de React&#10;Créer des composants fonctionnels"
                {...register('objectifs')}
              />
            </div>

            <div>
              <label className="label">Programme (un élément par ligne)</label>
              <textarea
                rows={6}
                className="input"
                placeholder="Introduction et concepts de base&#10;Composants et props&#10;State et lifecycle"
                {...register('programme')}
              />
            </div>
          </div>
        </div>

        {/* Options */}
        <div className="card">
          <h2 className="text-lg font-semibold text-secondary-800 mb-4">Options</h2>
          
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="w-5 h-5 text-primary-600 rounded"
                {...register('is_active')}
              />
              <span className="text-secondary-700">Formation active (visible sur le site)</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="w-5 h-5 text-primary-600 rounded"
                {...register('is_featured')}
              />
              <span className="text-secondary-700">Formation mise en avant (page d'accueil)</span>
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate('/admin/formations')}
            className="btn btn-secondary"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary flex items-center gap-2"
          >
            {loading ? (
              <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></span>
            ) : (
              <>
                <FiSave /> {isEdit ? 'Mettre à jour' : 'Créer'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminFormationForm;
