import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiPhone, FiAward, FiBriefcase, FiFileText, FiLinkedin, FiGlobe, FiUpload, FiX } from 'react-icons/fi';

const RegisterFormateur = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const fileInputRef = useRef(null);
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const { register, handleSubmit, watch, formState: { errors }, trigger } = useForm();
  const password = watch('password');

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const nextStep = async () => {
    const fieldsToValidate = step === 1
      ? ['nom', 'prenom', 'email', 'telephone']
      : ['specialite', 'experience', 'bio'];

    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  const onSubmit = async (data) => {
    setLoading(true);

    // Si on a des fichiers, on utilise FormData
    let submissionData;
    if (selectedFiles.length > 0) {
      submissionData = new FormData();
      // Ajouter tous les champs
      Object.keys(data).forEach(key => {
        if (data[key] !== undefined && data[key] !== null) {
          submissionData.append(key, data[key]);
        }
      });
      // Ajouter le rôle explicitement si pas dans data
      submissionData.append('role', 'formateur');
      // Ajouter les fichiers
      selectedFiles.forEach(file => {
        submissionData.append('diplomes_fichiers[]', file);
      });
    } else {
      submissionData = {
        ...data,
        role: 'formateur'
      };
    }

    const result = await registerUser(submissionData);
    setLoading(false);

    if (result.success) {
      navigate('/formateur');
    }
  };

  return (
    <div>
      {/* Header avec icône */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-4">
          <FiAward className="w-8 h-8 text-primary-600" />
        </div>
        <h1 className="text-2xl font-bold text-secondary-800">
          Devenir Formateur
        </h1>
        <p className="text-secondary-500 mt-2">
          Partagez votre expertise et formez la prochaine génération
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 1 ? 'bg-primary-600 text-white' : 'bg-secondary-200 text-secondary-500'}`}>
            1
          </div>
          <div className={`w-16 h-1 mx-2 ${step >= 2 ? 'bg-primary-600' : 'bg-secondary-200'}`}></div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 2 ? 'bg-primary-600 text-white' : 'bg-secondary-200 text-secondary-500'}`}>
            2
          </div>
          <div className={`w-16 h-1 mx-2 ${step >= 3 ? 'bg-primary-600' : 'bg-secondary-200'}`}></div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 3 ? 'bg-primary-600 text-white' : 'bg-secondary-200 text-secondary-500'}`}>
            3
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Step 1: Informations personnelles */}
        {step === 1 && (
          <>
            <h3 className="text-lg font-semibold text-secondary-700 mb-4">Informations personnelles</h3>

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

            {/* Téléphone */}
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
                <p className="text-red-500 text-sm mt-1">{errors.telephone.message}</p>
              )}
            </div>

            {/* LinkedIn & Site web */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">LinkedIn (optionnel)</label>
                <div className="relative">
                  <FiLinkedin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
                  <input
                    type="url"
                    className="input pl-10"
                    placeholder="linkedin.com/in/..."
                    {...register('linkedin')}
                  />
                </div>
              </div>
              <div>
                <label className="label">Site web (optionnel)</label>
                <div className="relative">
                  <FiGlobe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
                  <input
                    type="url"
                    className="input pl-10"
                    placeholder="www.monsite.com"
                    {...register('site_web')}
                  />
                </div>
              </div>
            </div>

            {/* Bouton Continuer - Étape 1 */}
            <div className="mt-6 pt-4 border-t border-secondary-100">
              <button
                type="button"
                onClick={nextStep}
                className="w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                Continuer
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </>
        )}

        {/* Step 2: Expertise et expérience */}
        {step === 2 && (
          <>
            <h3 className="text-lg font-semibold text-secondary-700 mb-4">Expertise et expérience</h3>

            {/* Spécialité */}
            <div>
              <label className="label">Domaine de spécialité</label>
              <div className="relative">
                <FiBriefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
                <select
                  className={`input pl-10 ${errors.specialite ? 'input-error' : ''}`}
                  {...register('specialite', {
                    required: 'La spécialité est obligatoire'
                  })}
                >
                  <option value="">Sélectionnez votre spécialité</option>
                  <option value="developpement-web">Développement Web</option>
                  <option value="developpement-mobile">Développement Mobile</option>
                  <option value="data-science">Data Science & IA</option>
                  <option value="cybersecurite">Cybersécurité</option>
                  <option value="cloud">Cloud Computing</option>
                  <option value="devops">DevOps</option>
                  <option value="marketing-digital">Marketing Digital</option>
                  <option value="design-ux">Design UX/UI</option>
                  <option value="gestion-projet">Gestion de projet</option>
                  <option value="langues">Langues</option>
                  <option value="autre">Autre</option>
                </select>
              </div>
              {errors.specialite && (
                <p className="text-red-500 text-sm mt-1">{errors.specialite.message}</p>
              )}
            </div>

            {/* Années d'expérience */}
            <div>
              <label className="label">Années d'expérience</label>
              <select
                className={`input ${errors.experience ? 'input-error' : ''}`}
                {...register('experience', {
                  required: 'L\'expérience est obligatoire'
                })}
              >
                <option value="">Sélectionnez votre expérience</option>
                <option value="1-3">1 à 3 ans</option>
                <option value="3-5">3 à 5 ans</option>
                <option value="5-10">5 à 10 ans</option>
                <option value="10+">Plus de 10 ans</option>
              </select>
              {errors.experience && (
                <p className="text-red-500 text-sm mt-1">{errors.experience.message}</p>
              )}
            </div>

            {/* Diplômes/Certifications */}
            <div>
              <label className="label">Diplômes et certifications</label>
              <div className="flex flex-col gap-3">
                <div className="relative">
                  <FiFileText className="absolute left-3 top-3 text-secondary-400" />
                  <textarea
                    className="input pl-10 min-h-[80px]"
                    placeholder="Ex: Master en Informatique, Certification AWS..."
                    {...register('diplomes')}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-secondary flex items-center justify-center gap-2 py-2 text-sm"
                  >
                    <FiUpload /> Joindre des justificatifs (PDF, Images...)
                  </button>

                  {selectedFiles.length > 0 && (
                    <div className="bg-secondary-50 p-3 rounded-lg border border-secondary-100 space-y-2">
                      <p className="text-xs font-medium text-secondary-600">Documents sélectionnés :</p>
                      {selectedFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-white p-2 rounded border border-secondary-100 text-xs">
                          <span className="truncate max-w-[200px]">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="text-red-500 hover:text-red-700 p-1"
                          >
                            <FiX />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <p className="text-[10px] text-secondary-500 mt-2 italic">
                * Les fichiers joints seront examinés par notre équipe pour valider votre profil.
              </p>
            </div>

            {/* Bio */}
            <div>
              <label className="label">Présentation professionnelle</label>
              <textarea
                className={`input min-h-[100px] ${errors.bio ? 'input-error' : ''}`}
                placeholder="Décrivez votre parcours, vos compétences et ce qui vous motive à former..."
                {...register('bio', {
                  required: 'La présentation est obligatoire',
                  minLength: {
                    value: 50,
                    message: 'La présentation doit contenir au moins 50 caractères'
                  }
                })}
              />
              {errors.bio && (
                <p className="text-red-500 text-sm mt-1">{errors.bio.message}</p>
              )}
            </div>

            {/* Boutons Navigation - Étape 2 */}
            <div className="mt-6 pt-4 border-t border-secondary-100 flex gap-4">
              <button
                type="button"
                onClick={prevStep}
                className="flex-1 py-3 px-4 bg-secondary-200 hover:bg-secondary-300 text-secondary-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Retour
              </button>
              <button
                type="button"
                onClick={nextStep}
                className="flex-1 py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                Continuer
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </>
        )}

        {/* Step 3: Disponibilité et mot de passe */}
        {step === 3 && (
          <>
            <h3 className="text-lg font-semibold text-secondary-700 mb-4">Disponibilité et sécurité</h3>

            {/* Tarif horaire */}
            <div>
              <label className="label">Tarif horaire souhaité (€/h)</label>
              <input
                type="number"
                className="input"
                placeholder="Ex: 50"
                {...register('tarif_horaire')}
              />
              <p className="text-secondary-500 text-xs mt-1">Indicatif, à discuter avec l'administration</p>
            </div>

            {/* Disponibilité */}
            <div>
              <label className="label">Disponibilité</label>
              <select
                className="input"
                {...register('disponibilite')}
              >
                <option value="temps-plein">Temps plein</option>
                <option value="temps-partiel">Temps partiel</option>
                <option value="weekend">Week-end uniquement</option>
                <option value="soir">Soir uniquement</option>
                <option value="flexible">Flexible</option>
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
                <Link to="/conditions-formateur" className="text-primary-600 hover:underline">
                  conditions pour les formateurs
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

            {/* Boutons Navigation - Étape 3 */}
            <div className="mt-6 pt-4 border-t border-secondary-100 flex gap-4">
              <button
                type="button"
                onClick={prevStep}
                className="flex-1 py-3 px-4 bg-secondary-200 hover:bg-secondary-300 text-secondary-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Retour
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                ) : (
                  <>
                    Soumettre ma candidature
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </>
                )}
              </button>
            </div>

            <p className="text-center text-secondary-500 text-sm mt-4">
              Votre candidature sera examinée par notre équipe. Vous recevrez une réponse sous 48h.
            </p>
          </>
        )}
      </form>

      {/* Login Link */}
      <p className="text-center mt-6 text-secondary-600">
        Déjà un compte formateur ?{' '}
        <Link to="/login/formateur" className="text-primary-600 font-medium hover:underline">
          Se connecter
        </Link>
      </p>

      {/* Switch to Etudiant */}
      <div className="mt-4 pt-4 border-t border-secondary-200">
        <p className="text-center text-secondary-500 text-sm">
          Vous êtes étudiant ?{' '}
          <Link to="/register/etudiant" className="text-primary-600 font-medium hover:underline">
            S'inscrire comme étudiant
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterFormateur;
