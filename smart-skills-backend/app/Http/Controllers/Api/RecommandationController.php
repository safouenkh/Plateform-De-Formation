<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Recommandation;
use App\Models\Formation;
use App\Services\RecommandationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class RecommandationController extends Controller
{
    protected RecommandationService $recommandationService;

    public function __construct(RecommandationService $recommandationService)
    {
        $this->recommandationService = $recommandationService;
    }

    /**
     * Get questionnaire for recommendations
     */
    public function getQuestionnaire()
    {
        $questionnaire = [
            [
                'id' => 1,
                'question' => 'Quel est votre niveau actuel en programmation ?',
                'type' => 'single',
                'options' => [
                    ['value' => 'debutant', 'label' => 'Débutant - Je n\'ai jamais programmé', 'score' => 0],
                    ['value' => 'initie', 'label' => 'Initié - J\'ai quelques bases', 'score' => 25],
                    ['value' => 'intermediaire', 'label' => 'Intermédiaire - Je code régulièrement', 'score' => 50],
                    ['value' => 'avance', 'label' => 'Avancé - Je maîtrise plusieurs langages', 'score' => 75],
                    ['value' => 'expert', 'label' => 'Expert - Je suis professionnel', 'score' => 100],
                ],
            ],
            [
                'id' => 2,
                'question' => 'Quels domaines vous intéressent le plus ?',
                'type' => 'multiple',
                'options' => [
                    ['value' => 'frontend', 'label' => 'Développement Frontend (HTML, CSS, JavaScript, React)'],
                    ['value' => 'backend', 'label' => 'Développement Backend (PHP, Laravel, Node.js)'],
                    ['value' => 'mobile', 'label' => 'Développement Mobile'],
                    ['value' => 'data', 'label' => 'Data Science & Machine Learning'],
                    ['value' => 'devops', 'label' => 'DevOps & Cloud'],
                    ['value' => 'design', 'label' => 'UI/UX Design'],
                ],
            ],
            [
                'id' => 3,
                'question' => 'Quel est votre objectif principal ?',
                'type' => 'single',
                'options' => [
                    ['value' => 'reconversion', 'label' => 'Reconversion professionnelle', 'score' => 0],
                    ['value' => 'evolution', 'label' => 'Évolution de carrière', 'score' => 50],
                    ['value' => 'competences', 'label' => 'Acquérir de nouvelles compétences', 'score' => 25],
                    ['value' => 'projet', 'label' => 'Réaliser un projet personnel', 'score' => 25],
                    ['value' => 'certification', 'label' => 'Obtenir une certification', 'score' => 75],
                ],
            ],
            [
                'id' => 4,
                'question' => 'Combien de temps pouvez-vous consacrer à la formation par semaine ?',
                'type' => 'single',
                'options' => [
                    ['value' => 'peu', 'label' => 'Moins de 5 heures', 'score' => 25],
                    ['value' => 'moyen', 'label' => '5 à 10 heures', 'score' => 50],
                    ['value' => 'beaucoup', 'label' => '10 à 20 heures', 'score' => 75],
                    ['value' => 'temps_plein', 'label' => 'Plus de 20 heures', 'score' => 100],
                ],
            ],
            [
                'id' => 5,
                'question' => 'Avez-vous déjà des connaissances dans ces technologies ?',
                'type' => 'multiple',
                'options' => [
                    ['value' => 'html_css', 'label' => 'HTML/CSS', 'score' => 10],
                    ['value' => 'javascript', 'label' => 'JavaScript', 'score' => 15],
                    ['value' => 'php', 'label' => 'PHP', 'score' => 15],
                    ['value' => 'python', 'label' => 'Python', 'score' => 15],
                    ['value' => 'sql', 'label' => 'SQL/Bases de données', 'score' => 10],
                    ['value' => 'git', 'label' => 'Git/Version Control', 'score' => 10],
                    ['value' => 'react', 'label' => 'React', 'score' => 20],
                    ['value' => 'laravel', 'label' => 'Laravel', 'score' => 20],
                    ['value' => 'aucune', 'label' => 'Aucune de ces technologies', 'score' => 0],
                ],
            ],
            [
                'id' => 6,
                'question' => 'Quel type de formation préférez-vous ?',
                'type' => 'single',
                'options' => [
                    ['value' => 'courte', 'label' => 'Formation courte (quelques jours)'],
                    ['value' => 'moyenne', 'label' => 'Formation moyenne (quelques semaines)'],
                    ['value' => 'longue', 'label' => 'Formation longue (plusieurs mois)'],
                    ['value' => 'flexible', 'label' => 'Peu importe, je suis flexible'],
                ],
            ],
        ];

        return $this->successResponse($questionnaire, 'Questionnaire récupéré');
    }

    /**
     * Submit questionnaire and get recommendations
     */
    public function submitQuestionnaire(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'reponses' => 'required|array',
            'reponses.*.question_id' => 'required|integer',
            'reponses.*.reponse' => 'required',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $user = $request->user();
        $reponses = $request->reponses;

        // Analyze responses
        $analysis = $this->recommandationService->analyzeResponses($reponses);

        // Get recommended formations
        $recommendedFormations = $this->recommandationService->getRecommendedFormations(
            $analysis['niveau_estime'],
            $analysis['domaines_interet'],
            $analysis['objectifs']
        );

        // Save recommendation
        $recommandation = Recommandation::create([
            'user_id' => $user->id,
            'reponses_questionnaire' => $reponses,
            'formations_recommandees' => $recommendedFormations->pluck('id')->toArray(),
            'score_niveau' => $analysis['score_niveau'],
            'niveau_estime' => $analysis['niveau_estime'],
            'domaines_interet' => $analysis['domaines_interet'],
            'objectifs' => $analysis['objectifs'],
            'analyse' => $analysis['analyse'],
        ]);

        return $this->successResponse([
            'recommandation' => $recommandation,
            'formations' => $recommendedFormations,
            'analyse' => $analysis,
        ], 'Recommandations générées avec succès');
    }

    /**
     * Get user's recommendation history
     */
    public function history(Request $request)
    {
        $recommandations = Recommandation::where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        // Load formations for each recommendation
        $recommandations->each(function ($rec) {
            $rec->formations_details = Formation::whereIn('id', $rec->formations_recommandees ?? [])
                ->with(['horaires' => function($q) {
                    $q->where('statut', 'planifie')->where('date_debut', '>=', now()->toDateString())->orderBy('date_debut');
                }])->get();
        });

        return $this->successResponse($recommandations, 'Historique des recommandations');
    }

    /**
     * Get latest recommendation
     */
    public function latest(Request $request)
    {
        $recommandation = Recommandation::where('user_id', $request->user()->id)
            ->latest()
            ->first();

        if (!$recommandation) {
            return $this->successResponse(null, 'Aucune recommandation trouvée');
        }

        $recommandation->formations_details = Formation::whereIn('id', $recommandation->formations_recommandees ?? [])
            ->with(['horaires' => function($q) {
                $q->where('statut', 'planifie')->where('date_debut', '>=', now()->toDateString())->orderBy('date_debut');
            }])->get();

        return $this->successResponse($recommandation, 'Dernière recommandation récupérée');
    }

    /**
     * Get quick recommendations based on category
     */
    public function quickRecommend(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'categorie' => 'nullable|string',
            'niveau' => 'nullable|in:debutant,intermediaire,avance',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $query = Formation::active()->available();

        if ($request->has('categorie')) {
            $query->byCategorie($request->categorie);
        }

        if ($request->has('niveau')) {
            $query->byNiveau($request->niveau);
        }

        $formations = $query->with(['horaires' => function($q) {
                $q->where('statut', 'planifie')->where('date_debut', '>=', now()->toDateString())->orderBy('date_debut');
            }])
            ->orderBy('is_featured', 'desc')
            ->orderBy('created_at', 'desc')
            ->take(6)
            ->get();

        return $this->successResponse($formations, 'Recommandations rapides');
    }
}
