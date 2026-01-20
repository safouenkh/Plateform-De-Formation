import { Outlet, Link } from 'react-router-dom';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center space-x-2 mb-8">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-primary-600 font-bold text-2xl">S</span>
          </div>
          <span className="text-2xl font-bold text-white">Smart Skills</span>
        </Link>

        {/* Form Container */}
        <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
          <Outlet />
        </div>

        {/* Back to home */}
        <p className="text-center mt-6 text-primary-100">
          <Link to="/" className="hover:text-white transition-colors">
            ← Retour à l'accueil
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;
