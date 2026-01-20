import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { FiMail, FiLock, FiEye, FiEyeOff, FiAward } from 'react-icons/fi';

const LoginFormateur = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    const result = await login(data.email, data.password, 'formateur');
    setLoading(false);
    
    if (result.success) {
      if (result.user.role === 'formateur') {
        navigate('/formateur');
      } else if (result.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  };

  return (
    <div>
      {/* Header avec icône */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-accent-100 rounded-full mb-4">
          <FiAward className="w-8 h-8 text-accent-600" />
        </div>
        <h1 className="text-2xl font-bold text-secondary-800">
          Espace Formateur
        </h1>
        <p className="text-secondary-500 mt-2">
          Connectez-vous pour gérer vos formations
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Email */}
        <div>
          <label className="label">Email professionnel</label>
          <div className="relative">
            <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
            <input
              type="email"
              className={`input pl-10 ${errors.email ? 'input-error' : ''}`}
              placeholder="formateur@email.com"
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
                required: 'Le mot de passe est obligatoire'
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

        {/* Remember + Forgot */}
        <div className="flex items-center justify-between">
          <label className="flex items-center">
            <input type="checkbox" className="w-4 h-4 text-accent-600 border-secondary-300 rounded focus:ring-accent-500" />
            <span className="ml-2 text-sm text-secondary-600">Se souvenir de moi</span>
          </label>
          <Link to="/forgot-password" className="text-sm text-accent-600 hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 bg-accent-600 hover:bg-accent-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
          ) : (
            'Se connecter'
          )}
        </button>
      </form>

      {/* Register Link */}
      <p className="text-center mt-6 text-secondary-600">
        Pas encore inscrit ?{' '}
        <Link to="/register/formateur" className="text-accent-600 font-medium hover:underline">
          Devenir formateur
        </Link>
      </p>

      {/* Switch to Etudiant */}
      <div className="mt-4 pt-4 border-t border-secondary-200">
        <p className="text-center text-secondary-500 text-sm">
          Vous êtes étudiant ?{' '}
          <Link to="/login/etudiant" className="text-primary-600 font-medium hover:underline">
            Connexion étudiant
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginFormateur;
