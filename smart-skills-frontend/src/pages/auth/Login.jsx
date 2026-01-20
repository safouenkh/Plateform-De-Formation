import { Link } from 'react-router-dom';
import { FiBookOpen, FiAward, FiArrowRight } from 'react-icons/fi';

const Login = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-secondary-800 text-center mb-2">
        Connexion
      </h1>
      <p className="text-secondary-500 text-center mb-8">
        Choisissez votre espace pour vous connecter
      </p>

      <div className="space-y-4">
        {/* Option Étudiant */}
        <Link
          to="/login/etudiant"
          className="block p-6 bg-gradient-to-r from-primary-50 to-primary-100 border-2 border-primary-200 rounded-xl hover:border-primary-400 hover:shadow-lg transition-all group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 bg-primary-500 rounded-full flex items-center justify-center">
                <FiBookOpen className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-secondary-800">
                  Je suis Étudiant
                </h3>
                <p className="text-secondary-500 text-sm">
                  Accédez à vos formations et suivez votre progression
                </p>
              </div>
            </div>
            <FiArrowRight className="w-6 h-6 text-primary-500 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        {/* Option Formateur */}
        <Link
          to="/login/formateur"
          className="block p-6 bg-gradient-to-r from-accent-50 to-accent-100 border-2 border-accent-200 rounded-xl hover:border-accent-400 hover:shadow-lg transition-all group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 bg-accent-500 rounded-full flex items-center justify-center">
                <FiAward className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-secondary-800">
                  Je suis Formateur
                </h3>
                <p className="text-secondary-500 text-sm">
                  Gérez vos formations et suivez vos participants
                </p>
              </div>
            </div>
            <FiArrowRight className="w-6 h-6 text-accent-500 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>
      </div>

      {/* Register Link */}
      <p className="text-center mt-8 text-secondary-600">
        Pas encore de compte ?{' '}
        <Link to="/register" className="text-primary-600 font-medium hover:underline">
          S'inscrire gratuitement
        </Link>
      </p>
    </div>
  );
};

export default Login;
