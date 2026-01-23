import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiPhone, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const { register: registerProfile, handleSubmit: handleProfileSubmit, formState: { errors: profileErrors } } = useForm({
    defaultValues: {
      nom: user?.nom || '',
      prenom: user?.prenom || '',
      email: user?.email || '',
      telephone: user?.telephone || ''
    }
  });

  const { register: registerPassword, handleSubmit: handlePasswordSubmit, formState: { errors: passwordErrors }, watch, reset: resetPassword } = useForm();
  const newPassword = watch('new_password');

  const onProfileSubmit = async (data) => {
    setLoading(true);
    const result = await updateProfile(data);
    setLoading(false);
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
        // Collect all error messages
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
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'formateur':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-green-100 text-green-800';
    }
  };

  const getRoleLabel = () => {
    switch (user?.role) {
      case 'admin':
        return 'Administrateur';
      case 'formateur':
        return 'Formateur';
      default:
        return 'Utilisateur';
    }
  };

  return (
    <div className="space-y-8 max-w-2xl animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-secondary-800">Mon profil</h1>
        <p className="text-secondary-500">Gérez vos informations personnelles</p>
      </div>

      {/* User Info Header */}
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <FiUser className="text-primary-600" size={32} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-secondary-800">
              {user?.prenom} {user?.nom}
            </h2>
            <p className="text-secondary-500">{user?.email}</p>
            <span className={`badge ${getRoleBadgeColor()} mt-1`}>{getRoleLabel()}</span>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <div className="card">
        <h2 className="text-lg font-semibold text-secondary-800 mb-6">Informations personnelles</h2>

        <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Nom</label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
                <input
                  type="text"
                  className={`input pl-10 ${profileErrors.nom ? 'input-error' : ''}`}
                  {...registerProfile('nom', { required: 'Le nom est obligatoire' })}
                />
              </div>
              {profileErrors.nom && (
                <p className="text-red-500 text-sm mt-1">{profileErrors.nom.message}</p>
              )}
            </div>

            <div>
              <label className="label">Prénom</label>
              <input
                type="text"
                className={`input ${profileErrors.prenom ? 'input-error' : ''}`}
                {...registerProfile('prenom', { required: 'Le prénom est obligatoire' })}
              />
              {profileErrors.prenom && (
                <p className="text-red-500 text-sm mt-1">{profileErrors.prenom.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="label">Email</label>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
              <input
                type="email"
                className={`input pl-10 ${profileErrors.email ? 'input-error' : ''}`}
                {...registerProfile('email', {
                  required: 'L\'email est obligatoire',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Email invalide'
                  }
                })}
              />
            </div>
            {profileErrors.email && (
              <p className="text-red-500 text-sm mt-1">{profileErrors.email.message}</p>
            )}
          </div>

          <div>
            <label className="label">Téléphone</label>
            <div className="relative">
              <FiPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
              <input
                type="tel"
                className="input pl-10"
                {...registerProfile('telephone')}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? (
              <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></span>
            ) : (
              'Enregistrer les modifications'
            )}
          </button>
        </form>
      </div>

      {/* Password Form */}
      <div className="card">
        <h2 className="text-lg font-semibold text-secondary-800 mb-6">Changer le mot de passe</h2>

        <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
          <div>
            <label className="label">Mot de passe actuel</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                className={`input pl-10 pr-10 ${passwordErrors.current_password ? 'input-error' : ''}`}
                {...registerPassword('current_password', { required: 'Le mot de passe actuel est obligatoire' })}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-secondary-400"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {passwordErrors.current_password && (
              <p className="text-red-500 text-sm mt-1">{passwordErrors.current_password.message}</p>
            )}
          </div>

          <div>
            <label className="label">Nouveau mot de passe</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                className={`input pl-10 ${passwordErrors.new_password ? 'input-error' : ''}`}
                {...registerPassword('new_password', {
                  required: 'Le nouveau mot de passe est obligatoire',
                  minLength: {
                    value: 8,
                    message: 'Le mot de passe doit contenir au moins 8 caractères'
                  }
                })}
              />
            </div>
            {passwordErrors.new_password && (
              <p className="text-red-500 text-sm mt-1">{passwordErrors.new_password.message}</p>
            )}
          </div>

          <div>
            <label className="label">Confirmer le nouveau mot de passe</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                className={`input pl-10 ${passwordErrors.password_confirmation ? 'input-error' : ''}`}
                {...registerPassword('password_confirmation', {
                  required: 'La confirmation est obligatoire',
                  validate: value => value === newPassword || 'Les mots de passe ne correspondent pas'
                })}
              />
            </div>
            {passwordErrors.password_confirmation && (
              <p className="text-red-500 text-sm mt-1">{passwordErrors.password_confirmation.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="btn btn-primary"
          >
            {passwordLoading ? (
              <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></span>
            ) : (
              'Modifier le mot de passe'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
