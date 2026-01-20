import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiArrowLeft, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('Veuillez entrer votre email');
      return;
    }

    setLoading(true);
    
    // Simulation d'envoi
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setSent(true);
    toast.success('Email envoyé ! Vérifiez votre boîte de réception.');
    setLoading(false);
  };

  if (sent) {
    return (
      <div className="text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <FiCheck className="text-green-600" size={32} />
        </div>
        <h1 className="text-2xl font-bold text-secondary-800 mb-2">
          Email envoyé !
        </h1>
        <p className="text-secondary-500 mb-6">
          Si un compte existe avec l'adresse <strong>{email}</strong>, 
          vous recevrez un email avec les instructions pour réinitialiser votre mot de passe.
        </p>
        <Link to="/login" className="btn btn-primary">
          Retour à la connexion
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-secondary-800 text-center mb-2">
        Mot de passe oublié ?
      </h1>
      <p className="text-secondary-500 text-center mb-8">
        Entrez votre email pour recevoir un lien de réinitialisation
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
            <input
              type="email"
              className="input pl-10"
              placeholder="votre@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full py-3 flex items-center justify-center"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
          ) : (
            'Envoyer le lien'
          )}
        </button>
      </form>

      <Link 
        to="/login" 
        className="flex items-center justify-center gap-2 mt-6 text-secondary-600 hover:text-primary-600"
      >
        <FiArrowLeft size={16} />
        Retour à la connexion
      </Link>
    </div>
  );
};

export default ForgotPassword;
