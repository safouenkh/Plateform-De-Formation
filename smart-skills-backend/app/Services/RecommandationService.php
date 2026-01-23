<?php

namespace App\Services;

use App\Models\Formation;
use App\Models\Recommandation;

class RecommandationService
{
    /**
     * Mapping between domains and categories
     */
    private array $domaineCategories = [
        'frontend' => ['HTML', 'CSS', 'JavaScript', 'React', 'Vue.js', 'Angular', 'TypeScript'],
        'backend' => ['PHP', 'Laravel', 'Node.js', 'Python', 'Django', 'Express', 'API REST'],
        'mobile' => ['React Native', 'Flutter', 'Android', 'iOS', 'Swift', 'Kotlin'],
        'data' => ['Python', 'Machine Learning', 'Data Science', 'SQL', 'Big Data', 'TensorFlow'],
        'devops' => ['Docker', 'Kubernetes', 'AWS', 'Azure', 'CI/CD', 'Linux', 'DevOps'],
        'design' => ['UI/UX', 'Figma', 'Adobe XD', 'Design', 'Photoshop'],
    ];

    /**
     * Analyze questionnaire responses
     */
    public function analyzeResponses(array $reponses): array
    {
        $scoreTotal = 0;
        $scoreMax = 0;
        $domainesInteret = [];
        $objectifs = [];
        $technologiesConnues = [];

        foreach ($reponses as $reponse) {
            $questionId = $reponse['question_id'];
            $value = $reponse['reponse'];

            switch ($questionId) {
                case 1: // Niveau en programmation
                    $scoreMap = [
                        'debutant' => 0,
                        'initie' => 25,
                        'intermediaire' => 50,
                        'avance' => 75,
                        'expert' => 100,
                    ];
                    $scoreTotal += $scoreMap[$value] ?? 0;
                    $scoreMax += 100;
                    break;

                case 2: // Domaines d'intérêt
                    if (is_array($value)) {
                        $domainesInteret = $value;
                    }
                    break;

                case 3: // Objectif principal
                    $objectifs[] = $value;
                    $scoreMap = [
                        'reconversion' => 0,
                        'evolution' => 50,
                        'competences' => 25,
                        'projet' => 25,
                        'certification' => 75,
                    ];
                    $scoreTotal += $scoreMap[$value] ?? 0;
                    $scoreMax += 100;
                    break;

                case 4: // Temps disponible
                    $scoreMap = [
                        'peu' => 25,
                        'moyen' => 50,
                        'beaucoup' => 75,
                        'temps_plein' => 100,
                    ];
                    $scoreTotal += $scoreMap[$value] ?? 0;
                    $scoreMax += 100;
                    break;

                case 5: // Technologies connues
                    if (is_array($value)) {
                        $technologiesConnues = $value;
                        $techScores = [
                            'html_css' => 10,
                            'javascript' => 15,
                            'php' => 15,
                            'python' => 15,
                            'sql' => 10,
                            'git' => 10,
                            'react' => 20,
                            'laravel' => 20,
                        ];
                        foreach ($value as $tech) {
                            $scoreTotal += $techScores[$tech] ?? 0;
                        }
                        $scoreMax += 115; // Max possible
                    }
                    break;

                case 6: // Type de formation préféré
                    // Used for filtering, not scoring
                    break;
            }
        }

        // Calculate normalized score (0-100)
        $scoreNiveau = $scoreMax > 0 ? round(($scoreTotal / $scoreMax) * 100) : 0;

        // Determine level
        $niveauEstime = Recommandation::getNiveauFromScore($scoreNiveau);

        // Generate analysis text
        $analyse = $this->generateAnalyse($niveauEstime, $domainesInteret, $objectifs, $technologiesConnues);

        return [
            'score_niveau' => $scoreNiveau,
            'niveau_estime' => $niveauEstime,
            'domaines_interet' => $domainesInteret,
            'objectifs' => $objectifs,
            'technologies_connues' => $technologiesConnues,
            'analyse' => $analyse,
        ];
    }

    /**
     * Get recommended formations based on analysis
     */
    public function getRecommendedFormations(string $niveau, array $domaines, array $objectifs): \Illuminate\Support\Collection
    {
        $query = Formation::active()->available()->with(['horaires' => function($q) {
            $q->where('statut', 'planifie')->where('date_debut', '>=', now()->toDateString())->orderBy('date_debut');
        }]);

        // Get categories matching the domains of interest
        $categories = [];
        foreach ($domaines as $domaine) {
            if (isset($this->domaineCategories[$domaine])) {
                $categories = array_merge($categories, $this->domaineCategories[$domaine]);
            }
        }

        // Build query
        if (!empty($categories)) {
            $query->where(function ($q) use ($categories) {
                foreach ($categories as $cat) {
                    $q->orWhere('categorie', 'like', "%{$cat}%")
                      ->orWhere('titre', 'like', "%{$cat}%");
                }
            });
        }

        // Prioritize matching level, but also suggest next level
        $niveaux = [$niveau];
        if ($niveau === 'debutant') {
            $niveaux[] = 'intermediaire';
        } elseif ($niveau === 'intermediaire') {
            $niveaux[] = 'avance';
            $niveaux[] = 'debutant';
        } else {
            $niveaux[] = 'intermediaire';
        }

        // Get formations with priority scoring
        $formations = $query->get()->map(function ($formation) use ($niveau, $domaines) {
            $score = 70; // Base score
            $raison = 'Correspond à votre profil';

            // Boost score if level matches exactly
            if ($formation->niveau === $niveau) {
                $score += 15;
                $raison = 'Adapté à votre niveau actuel';
            }

            // Boost if matches domains
            foreach ($domaines as $domaine) {
                if (isset($this->domaineCategories[$domaine])) {
                    $categories = $this->domaineCategories[$domaine];
                    foreach ($categories as $cat) {
                        if (stripos($formation->titre, $cat) !== false || stripos($formation->categorie, $cat) !== false) {
                            $score += 10;
                            $raison = "Correspond à votre intérêt pour le " . $domaine;
                            break 2;
                        }
                    }
                }
            }

            if ($formation->is_featured) {
                $score += 5;
            }

            $formation->score = min($score, 98);
            $formation->raison = $raison;
            return $formation;
        })->sortByDesc('score')->take(6)->values();

        // If not enough formations, add some featured ones
        if ($formations->count() < 4) {
            $existingIds = $formations->pluck('id');
            $additionalFormations = Formation::active()
                ->available()
                ->featured()
                ->whereNotIn('id', $existingIds)
                ->take(4 - $formations->count())
                ->get()
                ->map(function ($f) {
                    $f->score = 65;
                    $f->raison = 'Formation populaire recommandée';
                    return $f;
                });

            $formations = $formations->concat($additionalFormations);
        }

        return $formations;
    }

    /**
     * Generate analysis text
     */
    private function generateAnalyse(string $niveau, array $domaines, array $objectifs, array $technologies): string
    {
        $niveauLabels = [
            'debutant' => 'Débutant',
            'intermediaire' => 'Intermédiaire',
            'avance' => 'Avancé',
        ];

        $domaineLabels = [
            'frontend' => 'Développement Frontend',
            'backend' => 'Développement Backend',
            'mobile' => 'Développement Mobile',
            'data' => 'Data Science',
            'devops' => 'DevOps',
            'design' => 'Design UI/UX',
        ];

        $analyse = "Basé sur vos réponses, votre niveau estimé est **{$niveauLabels[$niveau]}**.\n\n";

        if (!empty($domaines)) {
            $domaineNames = array_map(fn($d) => $domaineLabels[$d] ?? $d, $domaines);
            $analyse .= "Vous êtes intéressé par : " . implode(', ', $domaineNames) . ".\n\n";
        }

        if (!empty($technologies) && !in_array('aucune', $technologies)) {
            $analyse .= "Vous avez déjà des connaissances en : " . implode(', ', $technologies) . ".\n\n";
        }

        // Add personalized recommendations
        if ($niveau === 'debutant') {
            $analyse .= "💡 **Conseil** : Nous vous recommandons de commencer par des formations fondamentales ";
            if (in_array('frontend', $domaines)) {
                $analyse .= "comme HTML/CSS et JavaScript avant de passer à React.";
            } elseif (in_array('backend', $domaines)) {
                $analyse .= "comme PHP et les bases de données avant de passer à Laravel.";
            } else {
                $analyse .= "pour construire des bases solides.";
            }
        } elseif ($niveau === 'intermediaire') {
            $analyse .= "💡 **Conseil** : Vous avez de bonnes bases. Il est temps d'approfondir vos connaissances ";
            $analyse .= "avec des frameworks et des projets plus complexes.";
        } else {
            $analyse .= "💡 **Conseil** : Votre niveau est avancé. Explorez des formations spécialisées ";
            $analyse .= "et des certifications pour valoriser vos compétences.";
        }

        return $analyse;
    }
}
