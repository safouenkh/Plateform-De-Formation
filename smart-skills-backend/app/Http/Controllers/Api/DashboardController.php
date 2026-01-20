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
     * Get admin dashboard statistics
     */
    public function adminStats()
    {
        $stats = [
            // Counts
            'total_utilisateurs' => User::where('role', 'utilisateur')->count(),
            'total_formateurs' => User::where('role', 'formateur')->count(),
            'total_formations' => Formation::count(),
            'formations_actives' => Formation::where('is_active', true)->count(),
            'total_inscriptions' => Inscription::count(),
            'inscriptions_confirmees' => Inscription::where('statut', 'confirmee')->count(),
            'inscriptions_ce_mois' => Inscription::whereMonth('created_at', now()->month)
                                                  ->whereYear('created_at', now()->year)
                                                  ->count(),

            // Revenue
            'chiffre_affaires_total' => Paiement::complete()->sum('montant'),
            'chiffre_affaires_mois' => Paiement::complete()
                ->whereMonth('date_paiement', now()->month)
                ->whereYear('date_paiement', now()->year)
                ->sum('montant'),
            'chiffre_affaires_en_ligne' => Paiement::complete()
                ->whereIn('mode_paiement', ['carte_bancaire', 'paypal'])
                ->sum('montant'),

            // Recent activity
            'nouveaux_utilisateurs_mois' => User::whereMonth('created_at', now()->month)
                                                 ->whereYear('created_at', now()->year)
                                                 ->count(),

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
            'total_sessions' => $formateur->horaires()->count(),
            'sessions_planifiees' => $formateur->horaires()->where('statut', 'planifie')->count(),
            'sessions_terminees' => $formateur->horaires()->where('statut', 'termine')->count(),
            'total_apprenants' => Inscription::whereIn('horaire_id', $horaireIds)
                ->where('statut', '!=', 'annulee')
                ->distinct('user_id')
                ->count('user_id'),
            'apprenants_ce_mois' => Inscription::whereIn('horaire_id', $horaireIds)
                ->where('statut', '!=', 'annulee')
                ->whereMonth('created_at', now()->month)
                ->distinct('user_id')
                ->count('user_id'),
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
                $months = ['', 'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
                return [
                    'mois' => $months[$item->month] . ' ' . $item->year,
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
                $months = ['', 'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
                return [
                    'mois' => $months[$item->month] . ' ' . $item->year,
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
