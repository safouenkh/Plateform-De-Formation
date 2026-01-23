import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { recommandationsAPI, formationsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  FiHelpCircle, FiArrowRight, FiArrowLeft, FiCheck, FiBook,
  FiRefreshCw, FiClock, FiStar, FiTrendingUp, FiAlertCircle, FiCalendar
} from 'react-icons/fi';

const Questionnaire = () => {
  const [questions, setQuestions] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);

  // Nouveaux états pour gérer les recommandations existantes
  const [existingRecommandation, setExistingRecommandation] = useState(null);
  const [showExisting, setShowExisting] = useState(true);
  const [allFormations, setAllFormations] = useState([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      // Charger les formations disponibles et vérifier les recommandations existantes en parallèle
      const [questionsRes, latestRes, formationsRes] = await Promise.all([
        recommandationsAPI.getQuestions().catch(() => ({ data: { questions: [] } })),
        recommandationsAPI.getLatest().catch(() => ({ data: { data: null } })),
        formationsAPI.getAll().catch(() => ({ data: [] }))
      ]);

      // Récupérer les questions
      const questionsData = questionsRes.data?.questions || questionsRes.data?.data || questionsRes.data || [];
      setQuestions(questionsData.length > 0 ? questionsData : getDefaultQuestions());

      // Récupérer les formations
      const result = formationsRes.data?.data;
      const data = result?.data || result || formationsRes.data || [];
      setAllFormations(Array.isArray(data) ? data : []);

      // Vérifier s'il y a une recommandation existante
      const latestData = latestRes.data?.data || latestRes.data;
      if (latestData && (latestData.formations_details?.length > 0 || latestData.formations_recommandees?.length > 0)) {
        setExistingRecommandation(latestData);
      }
    } catch (error) {
      console.error('Erreur chargement:', error);
      setQuestions(getDefaultQuestions());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultQuestions = () => [
    {
      id: 1,
      question: "Quel est votre niveau d'expérience en programmation ?",
      type: 'single',
      options: [
        { value: 'debutant', label: 'Débutant - Je n\'ai jamais codé' },
        { value: 'notion', label: 'Quelques notions - J\'ai déjà fait quelques tutoriels' },
        { value: 'intermediaire', label: 'Intermédiaire - J\'ai réalisé des projets personnels' },
        { value: 'avance', label: 'Avancé - Je code régulièrement depuis plus de 2 ans' }
      ]
    },
    {
      id: 2,
      question: "Quels domaines vous intéressent le plus ?",
      type: 'multiple',
      multiple: true,
      options: [
        { value: 'frontend', label: 'Développement Frontend (interfaces utilisateur)' },
        { value: 'backend', label: 'Développement Backend (serveurs, bases de données)' },
        { value: 'fullstack', label: 'Full Stack (les deux)' },
        { value: 'mobile', label: 'Développement Mobile' }
      ]
    },
    {
      id: 3,
      question: "Quelles technologies connaissez-vous déjà ?",
      type: 'multiple',
      multiple: true,
      options: [
        { value: 'html_css', label: 'HTML/CSS' },
        { value: 'javascript', label: 'JavaScript' },
        { value: 'php', label: 'PHP' },
        { value: 'python', label: 'Python' },
        { value: 'sql', label: 'SQL/Bases de données' },
        { value: 'aucune', label: 'Aucune de ces technologies' }
      ]
    },
    {
      id: 4,
      question: "Quel est votre objectif principal ?",
      type: 'single',
      options: [
        { value: 'reconversion', label: 'Reconversion professionnelle' },
        { value: 'evolution', label: 'Évolution dans mon poste actuel' },
        { value: 'projet', label: 'Réaliser un projet personnel' },
        { value: 'curiosite', label: 'Curiosité et culture générale' }
      ]
    },
    {
      id: 5,
      question: "Combien de temps pouvez-vous consacrer par semaine à votre formation ?",
      type: 'single',
      options: [
        { value: 'peu', label: 'Moins de 5 heures' },
        { value: 'moyen', label: '5 à 10 heures' },
        { value: 'beaucoup', label: '10 à 20 heures' },
        { value: 'temps_plein', label: 'Plus de 20 heures' }
      ]
    },
    {
      id: 6,
      question: "Quel est votre budget pour la formation ?",
      type: 'single',
      options: [
        { value: 'petit', label: 'Moins de 500€' },
        { value: 'moyen', label: '500€ à 1000€' },
        { value: 'important', label: '1000€ à 2000€' },
        { value: 'illimite', label: 'Plus de 2000€' }
      ]
    }
  ];

  const handleAnswer = (questionId, value) => {
    const question = questions.find(q => q.id === questionId);
    const isMultiple = question?.multiple || question?.type === 'multiple';

    if (isMultiple) {
      const currentAnswers = answers[questionId] || [];
      const newAnswers = currentAnswers.includes(value)
        ? currentAnswers.filter(v => v !== value)
        : [...currentAnswers, value];
      setAnswers({ ...answers, [questionId]: newAnswers });
    } else {
      setAnswers({ ...answers, [questionId]: value });
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      // Formater les réponses pour l'API
      const formattedReponses = Object.entries(answers).map(([questionId, reponse]) => ({
        question_id: parseInt(questionId),
        reponse: reponse
      }));

      const response = await recommandationsAPI.submit(formattedReponses);
      const recommandations = response.data?.recommandations ||
        response.data?.formations ||
        response.data?.data?.formations ||
        response.data || [];

      if (recommandations && Array.isArray(recommandations) && recommandations.length > 0) {
        setResults(recommandations);
        toast.success('Recommandations générées avec succès !');
      } else {
        // Si l'API ne renvoie pas d'array, on essaie de trouver les formations dedans
        const formationsList = recommandations?.formations || recommandations?.data || [];
        if (Array.isArray(formationsList) && formationsList.length > 0) {
          setResults(formationsList);
          toast.success('Recommandations générées !');
        } else {
          // Générer des recommandations localement en dernier recours
          const localResults = generateLocalRecommendations();
          setResults(localResults);
          toast.success('Recommandations générées localement !');
        }
      }
    } catch (error) {
      console.error('Erreur soumission:', error);
      // Générer des recommandations localement en cas d'erreur
      const localResults = generateLocalRecommendations();
      setResults(localResults);
      toast.success('Recommandations générées !');
    } finally {
      setSubmitting(false);
    }
  };

  const generateLocalRecommendations = () => {
    const niveau = answers[1];
    const domaines = answers[2] || [];
    const technologies = answers[3] || [];
    const budget = answers[6];

    let formations = [...allFormations];

    // Filtrer par niveau
    if (niveau === 'debutant' || niveau === 'notion') {
      formations = formations.filter(f => f.niveau === 'debutant' || f.niveau === 'intermediaire');
    } else if (niveau === 'avance') {
      formations = formations.filter(f => f.niveau !== 'debutant');
    }

    // Filtrer par budget si disponible
    if (budget === 'petit') {
      formations = formations.filter(f => parseFloat(f.prix) < 500);
    } else if (budget === 'moyen') {
      formations = formations.filter(f => parseFloat(f.prix) <= 1000);
    }

    // Calculer un score pour chaque formation
    formations = formations.map(f => {
      let score = 70; // Score de base

      // Bonus si le domaine correspond
      if (domaines.includes('frontend') && ['HTML/CSS', 'JavaScript', 'React'].includes(f.categorie)) {
        score += 15;
      }
      if (domaines.includes('backend') && ['PHP', 'Laravel', 'Node.js'].includes(f.categorie)) {
        score += 15;
      }
      if (domaines.includes('fullstack')) {
        score += 10;
      }

      // Bonus si formation populaire
      if (f.is_featured) {
        score += 5;
      }

      // Ajuster selon le niveau
      if (niveau === 'debutant' && f.niveau === 'debutant') {
        score += 10;
      } else if (niveau === 'avance' && f.niveau === 'avance') {
        score += 10;
      }

      return {
        ...f,
        id: f.id,
        formation_id: f.id,
        titre: f.titre,
        score: Math.min(score, 98),
        raison: getRaison(f, niveau, domaines)
      };
    });

    // Trier par score et prendre les 5 meilleures
    return formations
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  };

  const getRaison = (formation, niveau, domaines) => {
    if (niveau === 'debutant' && formation.niveau === 'debutant') {
      return 'Parfait pour commencer votre parcours';
    }
    if (domaines.includes('frontend') && ['HTML/CSS', 'JavaScript', 'React'].includes(formation.categorie)) {
      return 'Correspond à votre intérêt pour le frontend';
    }
    if (domaines.includes('backend') && ['PHP', 'Laravel'].includes(formation.categorie)) {
      return 'Idéal pour le développement backend';
    }
    if (formation.is_featured) {
      return 'Formation populaire et recommandée';
    }
    return 'Correspond à votre profil';
  };

  const startNewQuestionnaire = () => {
    setShowExisting(false);
    setExistingRecommandation(null);
    setResults(null);
    setCurrentStep(0);
    setAnswers({});
  };

  const currentQuestion = questions[currentStep];
  const isMultiple = currentQuestion?.multiple || currentQuestion?.type === 'multiple';
  const progress = questions.length > 0 ? ((currentStep + 1) / questions.length) * 100 : 0;

  // Vérifier si la question actuelle a une réponse
  const hasCurrentAnswer = () => {
    const answer = answers[currentQuestion?.id];
    if (isMultiple) {
      return Array.isArray(answer) && answer.length > 0;
    }
    return answer !== undefined && answer !== null && answer !== '';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Afficher les recommandations existantes
  if (existingRecommandation && showExisting && !results) {
    const existingFormations = existingRecommandation.formations_details || [];
    const createdAt = existingRecommandation.created_at
      ? new Date(existingRecommandation.created_at).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
      : 'récemment';

    return (
      <div className="max-w-3xl mx-auto space-y-8 animate-fadeIn">
        {/* En-tête */}
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiCheck className="text-green-600" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-secondary-800 mb-2">
            Vous avez déjà des recommandations !
          </h1>
          <p className="text-secondary-500">
            Questionnaire complété le {createdAt}
          </p>
        </div>

        {/* Option pour refaire le questionnaire */}
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <FiRefreshCw className="text-primary-600" size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-secondary-800 mb-1">
                Refaire le questionnaire ?
              </h3>
              <p className="text-secondary-600 text-sm mb-4">
                Vos objectifs ou préférences ont changé ? Obtenez de nouvelles recommandations personnalisées.
              </p>
              <button
                onClick={startNewQuestionnaire}
                className="btn btn-primary"
              >
                <FiRefreshCw className="mr-2" /> Nouveau questionnaire
              </button>
            </div>
          </div>
        </div>

        {/* Formations recommandées existantes */}
        {existingFormations.length > 0 ? (
          <div>
            <h2 className="text-xl font-bold text-secondary-800 mb-4 flex items-center gap-2">
              <FiStar className="text-yellow-500" />
              Vos recommandations actuelles
            </h2>
            <div className="space-y-4">
              {existingFormations.map((formation, index) => (
                <Link
                  key={formation.id || index}
                  to={`/formations/${formation.id}`}
                  className="card card-hover flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
                      <FiBook className="text-white" size={24} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-secondary-800">
                        {formation.titre}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-secondary-500">
                        <span>{formation.categorie}</span>
                        <span>•</span>
                        <span>{formation.duree_heures}h</span>
                        <span>•</span>
                        <span className="font-medium text-primary-600">{formation.prix} €</span>
                        {formation.horaires && formation.horaires.length > 0 && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1 text-primary-600 font-medium">
                              <FiCalendar size={14} />
                              {new Date(formation.horaires[0].date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                              <span className="mx-0.5 opacity-50">•</span>
                              {formation.horaires[0].heure_debut.split(':').slice(0, 2).join(':')}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <FiArrowRight className="text-primary-600" />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="card text-center py-8">
            <FiAlertCircle className="text-secondary-400 mx-auto mb-4" size={48} />
            <p className="text-secondary-500 mb-4">
              Les détails de vos recommandations ne sont plus disponibles.
            </p>
            <button
              onClick={startNewQuestionnaire}
              className="btn btn-primary"
            >
              Refaire le questionnaire
            </button>
          </div>
        )}

        {/* Analyse précédente si disponible */}
        {existingRecommandation.analyse && (
          <div className="card bg-secondary-50">
            <h3 className="font-semibold text-secondary-800 mb-3 flex items-center gap-2">
              <FiTrendingUp className="text-primary-600" />
              Votre profil
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {existingRecommandation.niveau_estime && (
                <div>
                  <p className="text-secondary-500">Niveau estimé</p>
                  <p className="font-medium text-secondary-800 capitalize">{existingRecommandation.niveau_estime}</p>
                </div>
              )}
              {existingRecommandation.domaines_interet?.length > 0 && (
                <div>
                  <p className="text-secondary-500">Domaines d'intérêt</p>
                  <p className="font-medium text-secondary-800">
                    {existingRecommandation.domaines_interet.join(', ')}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Lien vers le catalogue */}
        <div className="text-center">
          <Link to="/formations" className="text-primary-600 hover:underline flex items-center justify-center gap-2">
            Voir toutes les formations <FiArrowRight />
          </Link>
        </div>
      </div>
    );
  }

  // Afficher les résultats du nouveau questionnaire
  if (results) {
    return (
      <div className="max-w-2xl mx-auto space-y-8 animate-fadeIn">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiCheck className="text-green-600" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-secondary-800 mb-2">
            Vos recommandations personnalisées
          </h1>
          <p className="text-secondary-500">
            Basées sur vos réponses, voici les formations qui vous correspondent le mieux
          </p>
        </div>

        <div className="space-y-4">
          {results.length > 0 ? (
            results.map((formation, index) => (
              <Link
                key={formation.id || formation.formation_id || index}
                to={`/formations/${formation.id || formation.formation_id}`}
                className="card card-hover flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-14 h-14 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
                      <FiBook className="text-white" size={24} />
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center text-xs font-bold text-yellow-900">
                      {index + 1}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-secondary-800">
                      {formation.titre || formation.formation?.titre}
                    </h3>
                    <p className="text-sm text-secondary-500">
                      {formation.raison || `Compatibilité: ${formation.score}%`}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 bg-primary-100 text-primary-700 rounded">
                        {formation.categorie || formation.formation?.categorie}
                      </span>
                      <span className="text-xs text-secondary-400">
                        {formation.duree_heures || formation.formation?.duree_heures}h
                      </span>
                      {((formation.horaires && formation.horaires.length > 0) || (formation.formation?.horaires && formation.formation.horaires.length > 0)) && (
                        <div className="flex items-center gap-1 text-xs text-primary-600 font-medium">
                          <FiCalendar size={12} />
                          <span>
                            {(() => {
                              const list = formation.horaires || formation.formation.horaires;
                              const next = list[0];
                              return new Date(next.date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
                            })()}
                          </span>
                          <FiClock size={12} className="ml-1" />
                          <span>
                            {(() => {
                              const list = formation.horaires || formation.formation.horaires;
                              const next = list[0];
                              const parts = next.heure_debut.split(':');
                              return `${parts[0]}:${parts[1]}`;
                            })()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-primary-600">
                    {formation.prix || formation.formation?.prix} €
                  </div>
                  <div className="flex items-center gap-1 text-green-600 text-sm">
                    <FiTrendingUp size={14} />
                    {formation.score}%
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="card text-center py-8">
              <FiAlertCircle className="text-secondary-400 mx-auto mb-4" size={48} />
              <p className="text-secondary-500">
                Aucune formation ne correspond exactement à vos critères.
              </p>
              <Link to="/formations" className="btn btn-primary mt-4">
                Voir toutes les formations
              </Link>
            </div>
          )}
        </div>

        <div className="flex justify-center gap-4">
          <button
            onClick={startNewQuestionnaire}
            className="btn btn-secondary flex items-center gap-2"
          >
            <FiRefreshCw /> Recommencer
          </button>
          <Link to="/formations" className="btn btn-primary flex items-center gap-2">
            Voir le catalogue <FiArrowRight />
          </Link>
        </div>
      </div>
    );
  }

  // Afficher le questionnaire
  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fadeIn">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <FiHelpCircle className="text-primary-600" size={32} />
        </div>
        <h1 className="text-2xl font-bold text-secondary-800 mb-2">
          Trouvez votre formation idéale
        </h1>
        <p className="text-secondary-500">
          Répondez à quelques questions pour recevoir des recommandations personnalisées
        </p>
      </div>

      {/* Progress bar */}
      <div className="card">
        <div className="flex justify-between text-sm text-secondary-500 mb-2">
          <span>Question {currentStep + 1} sur {questions.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-secondary-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Question */}
      <div className="card">
        <h2 className="text-lg font-semibold text-secondary-800 mb-6">
          {currentQuestion?.question}
        </h2>

        <div className="space-y-3">
          {currentQuestion?.options?.map((option) => {
            const currentAnswer = answers[currentQuestion.id];
            const isSelected = isMultiple
              ? (currentAnswer || []).includes(option.value)
              : currentAnswer === option.value;

            return (
              <button
                key={option.value}
                onClick={() => handleAnswer(currentQuestion.id, option.value)}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${isSelected
                  ? 'border-primary-600 bg-primary-50'
                  : 'border-secondary-200 hover:border-primary-300'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-primary-600 bg-primary-600' : 'border-secondary-300'
                    }`}>
                    {isSelected && <FiCheck className="text-white" size={12} />}
                  </div>
                  <span className={isSelected ? 'text-primary-700 font-medium' : 'text-secondary-700'}>
                    {option.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {isMultiple && (
          <p className="text-sm text-secondary-500 mt-4 flex items-center gap-2">
            <FiAlertCircle size={14} />
            Vous pouvez sélectionner plusieurs réponses
          </p>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => setCurrentStep(currentStep - 1)}
          disabled={currentStep === 0}
          className="btn btn-secondary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiArrowLeft /> Précédent
        </button>

        {currentStep < questions.length - 1 ? (
          <button
            onClick={() => setCurrentStep(currentStep + 1)}
            disabled={!hasCurrentAnswer()}
            className="btn btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Suivant <FiArrowRight />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!hasCurrentAnswer() || submitting}
            className="btn btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></span>
                Analyse en cours...
              </>
            ) : (
              <>Voir mes recommandations <FiArrowRight /></>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default Questionnaire;
