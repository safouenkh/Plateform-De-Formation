<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Formation;
use App\Models\Inscription;
use App\Models\Paiement;
use App\Models\Formateur;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Month names for chart labels
     */
    private const MONTHS = ['', 'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

    /**
     * Get admin dashboard statistics
     * Optimized to reduce number of database queries
     */
    public function adminStats()
    {
        $currentMonth = now()->month;
        $currentYear = now()->year;

        // Consolidate user counts into single query
        $userCounts = User::selectRaw("
            SUM(CASE WHEN role = 'utilisateur' THEN 1 ELSE 0 END) as total_utilisateurs,
            SUM(CASE WHEN role = 'formateur' THEN 1 ELSE 0 END) as total_formateurs,
            SUM(CASE WHEN MONTH(created_at) = ? AND YEAR(created_at) = ? THEN 1 ELSE 0 END) as nouveaux_utilisateurs_mois
        ", [$currentMonth, $currentYear])->first();

        // Consolidate formation counts into single query
        $formationCounts = Formation::selectRaw("
            COUNT(*) as total_formations,
            SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as formations_actives
        ")->first();

        // Consolidate inscription counts into single query
        $inscriptionCounts = Inscription::selectRaw("
            COUNT(*) as total_inscriptions,
            SUM(CASE WHEN statut = 'confirmee' THEN 1 ELSE 0 END) as inscriptions_confirmees,
            SUM(CASE WHEN MONTH(created_at) = ? AND YEAR(created_at) = ? THEN 1 ELSE 0 END) as inscriptions_ce_mois
        ", [$currentMonth, $currentYear])->first();

        // Consolidate revenue calculations into single query
        $revenueCounts = Paiement::selectRaw("
            SUM(CASE WHEN statut = 'complete' THEN montant ELSE 0 END) as chiffre_affaires_total,
            SUM(CASE WHEN statut = 'complete' AND MONTH(date_paiement) = ? AND YEAR(date_paiement) = ? THEN montant ELSE 0 END) as chiffre_affaires_mois,
            SUM(CASE WHEN statut = 'complete' AND mode_paiement IN ('carte_bancaire', 'paypal') THEN montant ELSE 0 END) as chiffre_affaires_en_ligne
        ", [$currentMonth, $currentYear])->first();

        $stats = [
            // User counts
            'total_utilisateurs' => (int) ($userCounts->total_utilisateurs ?? 0),
            'total_formateurs' => (int) ($userCounts->total_formateurs ?? 0),
            'nouveaux_utilisateurs_mois' => (int) ($userCounts->nouveaux_utilisateurs_mois ?? 0),

            // Formation counts
            'total_formations' => (int) ($formationCounts->total_formations ?? 0),
            'formations_actives' => (int) ($formationCounts->formations_actives ?? 0),

            // Inscription counts
            'total_inscriptions' => (int) ($inscriptionCounts->total_inscriptions ?? 0),
            'inscriptions_confirmees' => (int) ($inscriptionCounts->inscriptions_confirmees ?? 0),
            'inscriptions_ce_mois' => (int) ($inscriptionCounts->inscriptions_ce_mois ?? 0),

            // Revenue
            'chiffre_affaires_total' => (float) ($revenueCounts->chiffre_affaires_total ?? 0),
            'chiffre_affaires_mois' => (float) ($revenueCounts->chiffre_affaires_mois ?? 0),
            'chiffre_affaires_en_ligne' => (float) ($revenueCounts->chiffre_affaires_en_ligne ?? 0),

            // Charts data
            'inscriptions_par_mois' => $this->getInscriptionsParMois(),
            'revenus_par_mois' => $this->getRevenusParMois(),
            'top_formations' => $this->getTopFormations(),
            'repartition_niveaux' => $this->getRepartitionNiveaux(),
        ];

        return $this->successResponse($stats, 'Statistiques admin récupérées');
    }

    /**
     * Get formateur dashboard statistics
     */
    public function formateurStats(Request $request)
    {
        $user = $request->user();
        $formateur = Formateur::where('user_id', $user->id)->first();

        if (!$formateur) {
            return $this->errorResponse('Profil formateur non trouvé', 404);
        }

        $horaireIds = $formateur->horaires()->pluck('id');

        $stats = [
            'formations' => $formateur->horaires()->with('formation')->get()->pluck('formation_id')->unique()->count(),
            'total_sessions' => $formateur->horaires()->count(),
            'sessions_planifiees' => $formateur->horaires()->where('statut', 'planifie')->count(),
            'sessionsAVenir' => $formateur->horaires()
                ->where('date_debut', '>=', now())
                ->where('statut', 'planifie')
                ->count(),
            'sessions_terminees' => $formateur->horaires()->where('statut', 'termine')->count(),
            'participants' => Inscription::whereIn('horaire_id', $horaireIds)
                ->where('statut', '!=', 'annulee')
                ->distinct('user_id')
                ->count('user_id'),
            'apprenants_ce_mois' => Inscription::whereIn('horaire_id', $horaireIds)
                ->where('statut', '!=', 'annulee')
                ->whereMonth('created_at', now()->month)
                ->distinct('user_id')
                ->count('user_id'),
            'certificatsDelivres' => Inscription::whereIn('horaire_id', $horaireIds)
                ->where('statut', 'terminee')
                ->count(),
            'prochaines_sessions' => $formateur->horaires()
                ->with(['formation', 'salle'])
                ->where('date_debut', '>=', now())
                ->where('statut', 'planifie')
                ->orderBy('date_debut')
                ->take(5)
                ->get(),
            'formations_enseignees' => $formateur->horaires()
                ->with('formation')
                ->get()
                ->pluck('formation')
                ->unique('id')
                ->values(),
        ];

        return $this->successResponse($stats, 'Statistiques formateur récupérées');
    }

    /**
     * Get public statistics for home page
     */
    public function publicStats()
    {
        $stats = [
            'total_formations' => Formation::where('is_active', true)->count(),
            'total_etudiants' => User::where('role', 'utilisateur')->count(),
            'total_formateurs' => User::where('role', 'formateur')->count(),
            'taux_satisfaction' => 98, // Valeur statique pour le moment ou calculée si avis implémentés
        ];

        return $this->successResponse($stats, 'Statistiques publiques récupérées');
    }

    /**
     * Get user dashboard statistics
     */
    public function userStats(Request $request)
    {
        $user = $request->user();

        $stats = [
            'total_inscriptions' => $user->inscriptions()->count(),
            'inscriptions_actives' => $user->inscriptions()
                ->whereIn('statut', ['en_attente', 'confirmee'])
                ->count(),
            'formations_terminees' => $user->inscriptions()
                ->where('statut', 'terminee')
                ->count(),
            'certificats' => $user->certificats()->count(),
            'total_depense' => $user->inscriptions()
                ->where('statut', '!=', 'annulee')
                ->sum('montant'),
            'inscriptions_recentes' => $user->inscriptions()
                ->with(['formation', 'horaire.formateur.user', 'horaire.salle'])
                ->orderBy('created_at', 'desc')
                ->take(5)
                ->get(),
            'certificats_recents' => $user->certificats()
                ->with('formation')
                ->orderBy('created_at', 'desc')
                ->take(5)
                ->get(),
            'formations_recommandees' => Formation::active()
                ->available()
                ->whereNotIn('id', $user->inscriptions()->pluck('formation_id'))
                ->orderBy('is_featured', 'desc')
                ->take(4)
                ->get(),
        ];

        return $this->successResponse($stats, 'Statistiques utilisateur récupérées');
    }

    /**
     * Get inscriptions per month (last 12 months)
     */
    private function getInscriptionsParMois()
    {
        return Inscription::select(
            DB::raw('YEAR(created_at) as year'),
            DB::raw('MONTH(created_at) as month'),
            DB::raw('COUNT(*) as count')
        )
            ->where('created_at', '>=', now()->subMonths(12))
            ->groupBy('year', 'month')
            ->orderBy('year')
            ->orderBy('month')
            ->get()
            ->map(function ($item) {
                return [
                    'mois' => self::MONTHS[$item->month] . ' ' . $item->year,
                    'inscriptions' => $item->count,
                ];
            });
    }

    /**
     * Get revenue per month (last 12 months)
     */
    private function getRevenusParMois()
    {
        return Paiement::select(
            DB::raw('YEAR(date_paiement) as year'),
            DB::raw('MONTH(date_paiement) as month'),
            DB::raw('SUM(montant) as total')
        )
            ->where('statut', 'complete')
            ->where('date_paiement', '>=', now()->subMonths(12))
            ->groupBy('year', 'month')
            ->orderBy('year')
            ->orderBy('month')
            ->get()
            ->map(function ($item) {
                return [
                    'mois' => self::MONTHS[$item->month] . ' ' . $item->year,
                    'revenus' => $item->total ?? 0,
                ];
            });
    }

    /**
     * Get top formations by inscriptions
     */
    private function getTopFormations()
    {
        return Formation::withCount(['inscriptions' => function ($query) {
            $query->where('statut', '!=', 'annulee');
        }])
            ->orderBy('inscriptions_count', 'desc')
            ->take(5)
            ->get()
            ->map(function ($formation) {
                return [
                    'titre' => $formation->titre,
                    'inscriptions' => $formation->inscriptions_count,
                    'categorie' => $formation->categorie,
                ];
            });
    }

    /**
     * Get distribution by level
     */
    private function getRepartitionNiveaux()
    {
        return Formation::groupBy('niveau')
            ->selectRaw('niveau, COUNT(*) as count')
            ->get()
            ->map(function ($item) {
                $labels = [
                    'debutant' => 'Débutant',
                    'intermediaire' => 'Intermédiaire',
                    'avance' => 'Avancé',
                ];
                return [
                    'niveau' => $labels[$item->niveau] ?? $item->niveau,
                    'count' => $item->count,
                ];
            });
    }
}
