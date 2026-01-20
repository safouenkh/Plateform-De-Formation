<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Paiement;
use App\Models\Inscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PaiementController extends Controller
{
    /**
     * Display a listing of paiements
     */
    public function index(Request $request)
    {
        $query = Paiement::with(['inscription.formation', 'inscription.user', 'user']);

        // Filter by user (for regular users)
        if ($request->user()->role === 'utilisateur') {
            $query->where('user_id', $request->user()->id);
        }

        // Filter by statut
        if ($request->has('statut')) {
            $query->where('statut', $request->statut);
        }

        // Filter by mode_paiement
        if ($request->has('mode_paiement')) {
            $query->where('mode_paiement', $request->mode_paiement);
        }

        // Filter by date range
        if ($request->has('date_debut') && $request->has('date_fin')) {
            $query->inDateRange($request->date_debut, $request->date_fin);
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = $request->get('per_page', 15);
        $paiements = $query->paginate($perPage);

        return $this->successResponse($paiements, 'Liste des paiements récupérée');
    }

    /**
     * Process online payment
     */
    public function processOnlinePayment(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'inscription_id' => 'required|exists:inscriptions,id',
            'mode_paiement' => 'required|in:carte_bancaire,paypal',
            'card_number' => 'required_if:mode_paiement,carte_bancaire|string',
            'card_expiry' => 'required_if:mode_paiement,carte_bancaire|string',
            'card_cvv' => 'required_if:mode_paiement,carte_bancaire|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $inscription = Inscription::findOrFail($request->inscription_id);

        // Verify ownership
        if ($inscription->user_id !== $request->user()->id) {
            return $this->errorResponse('Accès non autorisé', 403);
        }

        // Check if already paid
        if ($inscription->paiement && $inscription->paiement->statut === 'complete') {
            return $this->errorResponse('Cette inscription est déjà payée', 400);
        }

        // Simulate payment processing (in real app, integrate with payment gateway)
        $paymentSuccess = $this->simulatePayment($request);

        if (!$paymentSuccess) {
            // Update paiement status to failed
            if ($inscription->paiement) {
                $inscription->paiement->markAsFailed();
            }
            return $this->errorResponse('Le paiement a échoué. Veuillez réessayer.', 400);
        }

        // Update or create paiement
        $paiement = $inscription->paiement;
        if (!$paiement) {
            $paiement = Paiement::create([
                'inscription_id' => $inscription->id,
                'user_id' => $request->user()->id,
                'montant' => $inscription->montant,
                'mode_paiement' => $request->mode_paiement,
            ]);
        } else {
            $paiement->update(['mode_paiement' => $request->mode_paiement]);
        }

        // Mark as complete
        $paiement->markAsComplete();

        return $this->successResponse([
            'paiement' => $paiement->fresh(),
            'inscription' => $inscription->fresh()->load(['formation', 'horaire.formateur.user', 'horaire.salle'])
        ], 'Paiement effectué avec succès');
    }

    /**
     * Process on-site payment (admin/formateur)
     */
    public function processOnsitePayment(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'inscription_id' => 'required|exists:inscriptions,id',
            'mode_paiement' => 'required|in:especes,cheque,virement',
            'reference' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $inscription = Inscription::findOrFail($request->inscription_id);

        // Check if already paid
        if ($inscription->paiement && $inscription->paiement->statut === 'complete') {
            return $this->errorResponse('Cette inscription est déjà payée', 400);
        }

        // Update or create paiement
        $paiement = $inscription->paiement;
        if (!$paiement) {
            $paiement = Paiement::create([
                'inscription_id' => $inscription->id,
                'user_id' => $inscription->user_id,
                'montant' => $inscription->montant,
                'mode_paiement' => $request->mode_paiement,
                'details' => $request->reference ? "Référence: {$request->reference}" : null,
            ]);
        } else {
            $paiement->update([
                'mode_paiement' => $request->mode_paiement,
                'details' => $request->reference ? "Référence: {$request->reference}" : null,
            ]);
        }

        // Mark as complete
        $paiement->markAsComplete();

        return $this->successResponse([
            'paiement' => $paiement->fresh(),
            'inscription' => $inscription->fresh()
        ], 'Paiement enregistré avec succès');
    }

    /**
     * Refund a payment
     */
    public function refund(Paiement $paiement)
    {
        if ($paiement->statut !== 'complete') {
            return $this->errorResponse('Seuls les paiements complétés peuvent être remboursés', 400);
        }

        $paiement->refund();

        return $this->successResponse($paiement->fresh(), 'Remboursement effectué avec succès');
    }

    /**
     * Get payment statistics
     */
    public function statistics(Request $request)
    {
        $stats = [
            'total_paiements' => Paiement::count(),
            'paiements_completes' => Paiement::where('statut', 'complete')->count(),
            'paiements_en_attente' => Paiement::where('statut', 'en_attente')->count(),
            'paiements_echoues' => Paiement::where('statut', 'echoue')->count(),
            'paiements_rembourses' => Paiement::where('statut', 'rembourse')->count(),
            'chiffre_affaires_total' => Paiement::complete()->sum('montant'),
            'chiffre_affaires_mois' => Paiement::complete()
                ->whereMonth('date_paiement', now()->month)
                ->whereYear('date_paiement', now()->year)
                ->sum('montant'),
            'par_mode' => Paiement::complete()
                ->groupBy('mode_paiement')
                ->selectRaw('mode_paiement, SUM(montant) as total, COUNT(*) as count')
                ->get()
                ->keyBy('mode_paiement'),
            'evolution_mensuelle' => Paiement::complete()
                ->whereYear('date_paiement', now()->year)
                ->selectRaw('MONTH(date_paiement) as mois, SUM(montant) as total')
                ->groupBy('mois')
                ->orderBy('mois')
                ->get(),
        ];

        return $this->successResponse($stats, 'Statistiques des paiements');
    }

    /**
     * Display the specified paiement
     */
    public function show(Request $request, Paiement $paiement)
    {
        // Check access for regular users
        if ($request->user()->role === 'utilisateur' && $paiement->user_id !== $request->user()->id) {
            return $this->errorResponse('Accès non autorisé', 403);
        }

        $paiement->load(['inscription.formation', 'inscription.user', 'user']);

        return $this->successResponse($paiement, 'Paiement récupéré');
    }

    /**
     * Simulate payment processing (for demo purposes)
     */
    private function simulatePayment(Request $request): bool
    {
        // In a real application, this would integrate with a payment gateway
        // like Stripe, PayPal, etc.
        
        // For demo, we simulate a 95% success rate
        return rand(1, 100) <= 95;
    }
}
