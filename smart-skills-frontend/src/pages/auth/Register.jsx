import { Link } from 'react-router-dom';
import { FiBookOpen, FiAward, FiArrowRight, FiCheck } from 'react-icons/fi';

const Register = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-secondary-800 text-center mb-2">
        Créer un compte
      </h1>
      <p className="text-secondary-500 text-center mb-8">
        Choisissez le type de compte qui vous correspond
      </p>

      <div className="space-y-4">
        {/* Option Étudiant */}
        <Link
          to="/register/etudiant"
          className="block p-6 bg-gradient-to-r from-primary-50 to-primary-100 border-2 border-primary-200 rounded-xl hover:border-primary-400 hover:shadow-lg transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 bg-primary-500 rounded-full flex items-center justify-center">
                <FiBookOpen className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-secondary-800">
                  Compte Étudiant
                </h3>
                <p className="text-secondary-500 text-sm">
                  Apprenez et développez vos compétences
                </p>
              </div>
            </div>
            <FiArrowRight className="w-6 h-6 text-primary-500 group-hover:translate-x-1 transition-transform" />
          </div>
          <div className="space-y-2 text-sm text-secondary-600">
            <div className="flex items-center">
              <FiCheck className="w-4 h-4 text-primary-500 mr-2" />
              <span>Accès à toutes les formations</span>
            </div>
            <div className="flex items-center">
              <FiCheck className="w-4 h-4 text-primary-500 mr-2" />
              <span>Suivi de progression personnalisé</span>
            </div>
            <div className="flex items-center">
              <FiCheck className="w-4 h-4 text-primary-500 mr-2" />
              <span>Certificats de complétion</span>
            </div>
          </div>
        </Link>

        {/* Option Formateur */}
        <Link
          to="/register/formateur"
          className="block p-6 bg-gradient-to-r from-accent-50 to-accent-100 border-2 border-accent-200 rounded-xl hover:border-accent-400 hover:shadow-lg transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 bg-accent-500 rounded-full flex items-center justify-center">
                <FiAward className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-secondary-800">
                  Compte Formateur
                </h3>
                <p className="text-secondary-500 text-sm">
                  Partagez votre expertise
                </p>
              </div>
            </div>
            <FiArrowRight className="w-6 h-6 text-accent-500 group-hover:translate-x-1 transition-transform" />
          </div>
          <div className="space-y-2 text-sm text-secondary-600">
            <div className="flex items-center">
              <FiCheck className="w-4 h-4 text-accent-500 mr-2" />
              <span>Créez et gérez vos formations</span>
            </div>
            <div className="flex items-center">
              <FiCheck className="w-4 h-4 text-accent-500 mr-2" />
              <span>Suivez vos participants</span>
            </div>
            <div className="flex items-center">
              <FiCheck className="w-4 h-4 text-accent-500 mr-2" />
              <span>Rémunération attractive</span>
            </div>
          </div>
        </Link>
      </div>

      {/* Login Link */}
      <p className="text-center mt-8 text-secondary-600">
        Déjà un compte ?{' '}
        <Link to="/login" className="text-primary-600 font-medium hover:underline">
          Se connecter
        </Link>
      </p>
    </div>
  );
};

export default Register;
