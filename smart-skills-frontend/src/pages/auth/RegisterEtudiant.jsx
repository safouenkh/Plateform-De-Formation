import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiPhone, FiBookOpen, FiCalendar, FiMapPin } from 'react-icons/fi';

const RegisterEtudiant = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const password = watch('password');

  const onSubmit = async (data) => {
    setLoading(true);
    const result = await registerUser({
      nom: data.nom,
      prenom: data.prenom,
      email: data.email,
      password: data.password,
      password_confirmation: data.password_confirmation,
      telephone: data.telephone,
      date_naissance: data.date_naissance,
      ville: data.ville,
      niveau_etude: data.niveau_etude,
      domaine_interet: data.domaine_interet,
      role: 'utilisateur'
    });
    setLoading(false);
    
    if (result.success) {
      navigate('/user');
    }
  };

  return (
    <div>
      {/* Header avec icône */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-4">
          <FiBookOpen className="w-8 h-8 text-primary-600" />
        </div>
        <h1 className="text-2xl font-bold text-secondary-800">
          Inscription Étudiant
        </h1>
        <p className="text-secondary-500 mt-2">
          Créez votre compte et commencez à apprendre
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Nom & Prénom */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Nom</label>
            <div className="relative">
              <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
              <input
                type="text"
                className={`input pl-10 ${errors.nom ? 'input-error' : ''}`}
                placeholder="Votre nom"
                {...register('nom', {
                  required: 'Le nom est obligatoire'
                })}
              />
            </div>
            {errors.nom && (
              <p className="text-red-500 text-xs mt-1">{errors.nom.message}</p>
            )}
          </div>
          <div>
            <label className="label">Prénom</label>
            <input
              type="text"
              className={`input ${errors.prenom ? 'input-error' : ''}`}
              placeholder="Votre prénom"
              {...register('prenom', {
                required: 'Le prénom est obligatoire'
              })}
            />
            {errors.prenom && (
              <p className="text-red-500 text-xs mt-1">{errors.prenom.message}</p>
            )}
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
            <input
              type="email"
              className={`input pl-10 ${errors.email ? 'input-error' : ''}`}
              placeholder="votre@email.com"
              {...register('email', {
                required: 'L\'email est obligatoire',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Email invalide'
                }
              })}
            />
          </div>
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Téléphone & Date de naissance */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Téléphone</label>
            <div className="relative">
              <FiPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
              <input
                type="tel"
                className={`input pl-10 ${errors.telephone ? 'input-error' : ''}`}
                placeholder="06 12 34 56 78"
                {...register('telephone', {
                  required: 'Le téléphone est obligatoire'
                })}
              />
            </div>
            {errors.telephone && (
              <p className="text-red-500 text-xs mt-1">{errors.telephone.message}</p>
            )}
          </div>
          <div>
            <label className="label">Date de naissance</label>
            <div className="relative">
              <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
              <input
                type="date"
                className={`input pl-10 ${errors.date_naissance ? 'input-error' : ''}`}
                {...register('date_naissance')}
              />
            </div>
          </div>
        </div>

        {/* Ville */}
        <div>
          <label className="label">Ville</label>
          <div className="relative">
            <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
            <input
              type="text"
              className="input pl-10"
              placeholder="Votre ville"
              {...register('ville')}
            />
          </div>
        </div>

        {/* Niveau d'étude */}
        <div>
          <label className="label">Niveau d'étude</label>
          <select
            className={`input ${errors.niveau_etude ? 'input-error' : ''}`}
            {...register('niveau_etude', {
              required: 'Le niveau d\'étude est obligatoire'
            })}
          >
            <option value="">Sélectionnez votre niveau</option>
            <option value="bac">Baccalauréat</option>
            <option value="bac+2">Bac +2 (BTS, DUT)</option>
            <option value="bac+3">Bac +3 (Licence)</option>
            <option value="bac+5">Bac +5 (Master)</option>
            <option value="bac+8">Bac +8 (Doctorat)</option>
            <option value="autodidacte">Autodidacte</option>
            <option value="autre">Autre</option>
          </select>
          {errors.niveau_etude && (
            <p className="text-red-500 text-sm mt-1">{errors.niveau_etude.message}</p>
          )}
        </div>

        {/* Domaine d'intérêt */}
        <div>
          <label className="label">Domaine d'intérêt principal</label>
          <select
            className="input"
            {...register('domaine_interet')}
          >
            <option value="">Sélectionnez un domaine</option>
            <option value="informatique">Informatique & Tech</option>
            <option value="marketing">Marketing Digital</option>
            <option value="design">Design & Créativité</option>
            <option value="business">Business & Management</option>
            <option value="langues">Langues</option>
            <option value="data">Data & IA</option>
            <option value="autre">Autre</option>
          </select>
        </div>

        {/* Password */}
        <div>
          <label className="label">Mot de passe</label>
          <div className="relative">
            <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              className={`input pl-10 pr-10 ${errors.password ? 'input-error' : ''}`}
              placeholder="••••••••"
              {...register('password', {
                required: 'Le mot de passe est obligatoire',
                minLength: {
                  value: 8,
                  message: 'Le mot de passe doit contenir au moins 8 caractères'
                }
              })}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="label">Confirmer le mot de passe</label>
          <div className="relative">
            <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              className={`input pl-10 ${errors.password_confirmation ? 'input-error' : ''}`}
              placeholder="••••••••"
              {...register('password_confirmation', {
                required: 'La confirmation est obligatoire',
                validate: value => value === password || 'Les mots de passe ne correspondent pas'
              })}
            />
          </div>
          {errors.password_confirmation && (
            <p className="text-red-500 text-sm mt-1">{errors.password_confirmation.message}</p>
          )}
        </div>

        {/* Conditions */}
        <div className="flex items-start">
          <input
            type="checkbox"
            className="w-4 h-4 mt-1 text-primary-600 border-secondary-300 rounded focus:ring-primary-500"
            {...register('conditions', {
              required: 'Vous devez accepter les conditions'
            })}
          />
          <label className="ml-2 text-sm text-secondary-600">
            J'accepte les{' '}
            <Link to="/conditions" className="text-primary-600 hover:underline">
              conditions d'utilisation
            </Link>{' '}
            et la{' '}
            <Link to="/confidentialite" className="text-primary-600 hover:underline">
              politique de confidentialité
            </Link>
          </label>
        </div>
        {errors.conditions && (
          <p className="text-red-500 text-sm">{errors.conditions.message}</p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full py-3 flex items-center justify-center"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
          ) : (
            'Créer mon compte étudiant'
          )}
        </button>
      </form>

      {/* Login Link */}
      <p className="text-center mt-6 text-secondary-600">
        Déjà un compte ?{' '}
        <Link to="/login/etudiant" className="text-primary-600 font-medium hover:underline">
          Se connecter
        </Link>
      </p>

      {/* Switch to Formateur */}
      <div className="mt-4 pt-4 border-t border-secondary-200">
        <p className="text-center text-secondary-500 text-sm">
          Vous êtes formateur ?{' '}
          <Link to="/register/formateur" className="text-accent-600 font-medium hover:underline">
            S'inscrire comme formateur
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterEtudiant;
