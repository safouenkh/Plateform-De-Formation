import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  FiUser, FiMail, FiPhone, FiLock, FiEye, FiEyeOff,
  FiFileText, FiUpload, FiTrash2, FiDownload, FiAward, FiBriefcase
} from 'react-icons/fi';

const Profile = () => {
  const { user, updateProfile, checkAuth } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const fileInputRef = useRef(null);
  const [docType, setDocType] = useState('diplome');
  const [docTitle, setDocTitle] = useState('');

  const isFormateur = user?.role === 'formateur';

  const { register: registerProfile, handleSubmit: handleProfileSubmit, formState: { errors: profileErrors } } = useForm({
    defaultValues: {
      nom: user?.nom || '',
      prenom: user?.prenom || '',
      email: user?.email || '',
      telephone: user?.telephone || '',
      specialite: user?.formateur?.specialite || '',
      bio: user?.formateur?.bio || '',
      experience: user?.formateur?.niveau_experience || '',
      tarif_horaire: user?.formateur?.tarif_horaire || '',
      diplomes: user?.formateur?.diplomes || '',
    }
  });

  const { register: registerPassword, handleSubmit: handlePasswordSubmit, formState: { errors: passwordErrors }, watch, reset: resetPassword } = useForm();
  const newPassword = watch('new_password');

  const onProfileSubmit = async (data) => {
    setLoading(true);

    // Nettoyer les données avant l'envoi
    const cleanData = { ...data };

    // Convertir les chaînes vides en null pour les champs optionnels formateur
    if (isFormateur) {
      if (cleanData.tarif_horaire === '') cleanData.tarif_horaire = null;
      if (cleanData.experience === '') cleanData.experience = null;
      if (cleanData.bio === '') cleanData.bio = null;
      if (cleanData.diplomes === '') cleanData.diplomes = null;
      if (cleanData.specialite === '') cleanData.specialite = null; // Attention, specialite est parfois required
    }

    // Gestion de la date_naissance si elle existe et est vide
    if (cleanData.date_naissance === '') cleanData.date_naissance = null;

    // Gestion du téléphone
    if (cleanData.telephone === '') cleanData.telephone = null;

    const result = await updateProfile(cleanData);
    setLoading(false);

    if (result.success) {
      // Pas besoin de recharger, updateProfile met déjà à jour le user
      // Mais si on veut être sûr d'avoir les dernières infos formateur
      checkAuth();
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!docTitle) {
      toast.error('Veuillez donner un titre au document');
      return;
    }

    setUploadingDoc(true);
    const formData = new FormData();
    formData.append('document', file);
    formData.append('type', docType);
    formData.append('titre', docTitle);

    try {
      await authAPI.uploadDocument(formData);
      toast.success('Document téléversé avec succès');
      setDocTitle('');
      // Refresh user data (this will depend on how updateProfile is implemented in AuthContext, 
      // but ideally we should have a way to refresh user info)
      checkAuth();
    } catch (error) {
      toast.error('Erreur lors du téléversement');
    } finally {
      setUploadingDoc(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteDoc = async (docId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce document ?')) return;

    try {
      await authAPI.deleteDocument(docId);
      toast.success('Document supprimé');
      checkAuth();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const onPasswordSubmit = async (data) => {
    setPasswordLoading(true);
    try {
      await authAPI.changePassword({
        current_password: data.current_password,
        password: data.new_password,
        password_confirmation: data.password_confirmation
      });
      toast.success('Mot de passe modifié avec succès');
      resetPassword();
    } catch (error) {
      const message = error.response?.data?.message;
      const errors = error.response?.data?.errors;

      if (errors) {
        const allErrors = Object.values(errors).flat();
        allErrors.forEach(err => toast.error(err));
      } else {
        toast.error(message || 'Erreur lors du changement de mot de passe');
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  const getRoleBadgeColor = () => {
    switch (user?.role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'formateur': return 'bg-blue-100 text-blue-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  const getRoleLabel = () => {
    switch (user?.role) {
      case 'admin': return 'Administrateur';
      case 'formateur': return 'Formateur';
      default: return 'Utilisateur';
    }
  };

  return (
    <div className="space-y-8 max-w-4xl animate-fadeIn pb-12">
      <div>
        <h1 className="text-2xl font-bold text-secondary-800">Mon profil</h1>
        <p className="text-secondary-500">Gérez vos informations personnelles et professionnelles</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Profile Form */}
          <div className="card">
            <h2 className="text-lg font-semibold text-secondary-800 mb-6 flex items-center gap-2">
              <FiUser className="text-primary-600" /> Informations Personnelles
            </h2>

            <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Nom</label>
                  <input
                    type="text"
                    className={`input ${profileErrors.nom ? 'input-error' : ''}`}
                    {...registerProfile('nom', { required: 'Le nom est obligatoire' })}
                  />
                  {profileErrors.nom && <p className="text-red-500 text-sm mt-1">{profileErrors.nom.message}</p>}
                </div>

                <div>
                  <label className="label">Prénom</label>
                  <input
                    type="text"
                    className={`input ${profileErrors.prenom ? 'input-error' : ''}`}
                    {...registerProfile('prenom', { required: 'Le prénom est obligatoire' })}
                  />
                  {profileErrors.prenom && <p className="text-red-500 text-sm mt-1">{profileErrors.prenom.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Email</label>
                  <input
                    type="email"
                    className={`input ${profileErrors.email ? 'input-error' : ''}`}
                    {...registerProfile('email', { required: 'L\'email est obligatoire' })}
                  />
                </div>
                <div>
                  <label className="label">Téléphone</label>
                  <input type="tel" className="input" {...registerProfile('telephone')} />
                </div>
              </div>

              {isFormateur && (
                <>
                  <hr className="border-secondary-100 my-6" />
                  <h2 className="text-lg font-semibold text-secondary-800 mb-6 flex items-center gap-2">
                    <FiBriefcase className="text-primary-600" /> Profil Professionnel
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="label">Spécialité</label>
                      <input type="text" className="input" {...registerProfile('specialite')} />
                    </div>
                    <div>
                      <label className="label">Niveau d'expérience</label>
                      <select className="input" {...registerProfile('experience')}>
                        <option value="debutant">Débutant</option>
                        <option value="intermediaire">Intermédiaire</option>
                        <option value="expert">Expert</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="label">Tarif Horaire (€)</label>
                    <input type="number" className="input" {...registerProfile('tarif_horaire')} />
                  </div>

                  <div>
                    <label className="label">Diplômes et certifications (Texte)</label>
                    <textarea
                      className="input min-h-[100px]"
                      placeholder="Listez vos diplômes..."
                      {...registerProfile('diplomes')}
                    />
                  </div>

                  <div>
                    <label className="label">Bio</label>
                    <textarea
                      className="input min-h-[120px]"
                      placeholder="Parlez-nous de vous..."
                      {...registerProfile('bio')}
                    />
                  </div>
                </>
              )}

              <button type="submit" disabled={loading} className="btn btn-primary w-full md:w-auto">
                {loading ? <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></span> : 'Enregistrer les modifications'}
              </button>
            </form>
          </div>

          {/* Documents Section (Only for Formateurs) */}
          {isFormateur && (
            <div className="card">
              <h2 className="text-lg font-semibold text-secondary-800 mb-6 flex items-center gap-2">
                <FiFileText className="text-primary-600" /> Mes Documents (PDF, Images, Word)
              </h2>

              {/* Upload Form */}
              <div className="bg-secondary-50 p-4 rounded-xl mb-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label text-xs">Type de document</label>
                    <select className="input text-sm" value={docType} onChange={(e) => setDocType(e.target.value)}>
                      <option value="diplome">Diplôme</option>
                      <option value="certification">Certification</option>
                      <option value="cv">CV</option>
                    </select>
                  </div>
                  <div>
                    <label className="label text-xs">Titre du document</label>
                    <input
                      type="text"
                      className="input text-sm"
                      placeholder="Ex: Master Informatique"
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingDoc}
                    className="btn btn-secondary flex-1 flex items-center justify-center gap-2"
                  >
                    {uploadingDoc ? 'Téléversement...' : <><FiUpload /> Choisir et Envoyer</>}
                  </button>
                  <input
                    type="file"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  />
                </div>
                <p className="text-[10px] text-secondary-500">Formats acceptés: PDF, JPG, PNG, DOCX. Taille max: 10Mo</p>
              </div>

              {/* Documents List */}
              <div className="space-y-3">
                {user?.formateur?.diplomes_fichiers?.length > 0 ? (
                  user.formateur.diplomes_fichiers.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 border border-secondary-100 rounded-lg hover:bg-secondary-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-50 rounded flex items-center justify-center text-primary-600">
                          <FiAward size={20} />
                        </div>
                        <div>
                          <p className="font-medium text-secondary-800 text-sm">{doc.titre}</p>
                          <p className="text-xs text-secondary-500 capitalize">{doc.type} • {doc.extension.toUpperCase()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <a href={doc.url} target="_blank" rel="noreferrer" className="p-2 text-secondary-400 hover:text-primary-600">
                          <FiDownload size={18} />
                        </a>
                        <button onClick={() => handleDeleteDoc(doc.id)} className="p-2 text-secondary-400 hover:text-red-600">
                          <FiTrash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center py-8 text-secondary-400 text-sm">Aucun document téléversé</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
          {/* User Side Info */}
          <div className="card text-center">
            <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiUser className="text-primary-600" size={48} />
            </div>
            <h2 className="text-xl font-bold text-secondary-800">{user?.prenom} {user?.nom}</h2>
            <span className={`badge ${getRoleBadgeColor()} mt-2`}>{getRoleLabel()}</span>
            <p className="text-secondary-500 mt-4 text-sm">{user?.email}</p>
          </div>

          {/* Password Form */}
          <div className="card">
            <h2 className="text-lg font-semibold text-secondary-800 mb-6">Sécurité</h2>
            <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
              <div>
                <label className="label">Mot de passe actuel</label>
                <input type="password" className="input" {...registerPassword('current_password', { required: true })} />
              </div>
              <div>
                <label className="label">Nouveau mot de passe</label>
                <input type="password" className="input" {...registerPassword('new_password', {
                  required: 'Le nouveau mot de passe est obligatoire',
                  minLength: { value: 8, message: 'Minimum 8 caractères' }
                })} />
                {passwordErrors.new_password && <p className="text-red-500 text-sm mt-1">{passwordErrors.new_password.message}</p>}
              </div>
              <div>
                <label className="label">Confirmer le nouveau mot de passe</label>
                <input type="password" className="input" {...registerPassword('password_confirmation', {
                  required: 'La confirmation est obligatoire',
                  validate: value => value === newPassword || 'Les mots de passe ne correspondent pas'
                })} />
                {passwordErrors.password_confirmation && <p className="text-red-500 text-sm mt-1">{passwordErrors.password_confirmation.message}</p>}
              </div>
              <button type="submit" disabled={passwordLoading} className="btn btn-secondary w-full">
                {passwordLoading ? 'Mise à jour...' : 'Changer le mot de passe'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
