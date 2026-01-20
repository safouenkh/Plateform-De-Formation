<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inscription;
use App\Models\Formation;
use App\Models\Horaire;
use App\Models\Paiement;
use App\Mail\InscriptionConfirmation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class InscriptionController extends Controller
{
    /**
     * Display a listing of inscriptions
     */
    public function index(Request $request)
    {
        $query = Inscription::with(['user', 'formation', 'horaire.formateur.user', 'horaire.salle', 'paiement']);

        // Filter by user (for regular users)
        if ($request->user()->role === 'utilisateur') {
            $query->where('user_id', $request->user()->id);
        }

        // Filter by formation
        if ($request->has('formation_id')) {
            $query->where('formation_id', $request->formation_id);
        }

        // Filter by horaire
        if ($request->has('horaire_id')) {
            $query->where('horaire_id', $request->horaire_id);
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

        // Search by user name
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->whereHas('user', function ($q) use ($search) {
                $q->where('nom', 'like', "%{$search}%")
                    ->orWhere('prenom', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = $request->get('per_page', 15);
        $inscriptions = $query->paginate($perPage);

        return $this->successResponse($inscriptions, 'Liste des inscriptions récupérée');
    }

    /**
     * Store a newly created inscription
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'formation_id' => 'required|exists:formations,id',
            'horaire_id' => 'nullable|exists:horaires,id',
            'mode_paiement' => 'required|in:en_ligne,sur_place',
            'notes' => 'nullable|string',
        ], [
            'formation_id.required' => 'La formation est obligatoire',
            'mode_paiement.required' => 'Le mode de paiement est obligatoire',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $formation = Formation::findOrFail($request->formation_id);
        $user = $request->user();

        // Check if already enrolled
        $existingInscription = Inscription::where('user_id', $user->id)
            ->where('formation_id', $request->formation_id)
            ->where('horaire_id', $request->horaire_id)
            ->whereNotIn('statut', ['annulee'])
            ->first();

        if ($existingInscription) {
            return $this->errorResponse('Vous êtes déjà inscrit à cette formation', 400);
        }

        // Check availability
        if (!$formation->hasAvailablePlaces()) {
            return $this->errorResponse('Cette formation n\'a plus de places disponibles', 400);
        }

        // If horaire specified, validate it
        $horaire = null;
        if ($request->horaire_id) {
            $horaire = Horaire::where('id', $request->horaire_id)
                ->where('formation_id', $request->formation_id)
                ->where('statut', 'planifie')
                ->first();

            if (!$horaire) {
                return $this->errorResponse('L\'horaire sélectionné n\'est pas valide', 400);
            }
        }

        DB::beginTransaction();

        try {
            // Create inscription
            $inscription = Inscription::create([
                'user_id' => $user->id,
                'formation_id' => $formation->id,
                'horaire_id' => $request->horaire_id,
                'date_inscription' => now(),
                'statut' => $request->mode_paiement === 'sur_place' ? 'confirmee' : 'en_attente',
                'mode_paiement' => $request->mode_paiement,
                'montant' => $formation->prix,
                'notes' => $request->notes,
            ]);

            // Decrement available places
            $formation->decrementPlaces();

            // Create paiement record
            $paiement = Paiement::create([
                'inscription_id' => $inscription->id,
                'user_id' => $user->id,
                'montant' => $formation->prix,
                'mode_paiement' => $request->mode_paiement === 'sur_place' ? 'especes' : 'carte_bancaire',
                'statut' => $request->mode_paiement === 'sur_place' ? 'en_attente' : 'en_attente',
            ]);

            DB::commit();

            // Send confirmation email
            $inscription->load(['formation', 'horaire.formateur.user', 'horaire.salle', 'user']);
            
            try {
                Mail::to($user->email)->send(new InscriptionConfirmation($inscription));
            } catch (\Exception $e) {
                // Log error but don't fail the inscription
                \Log::error('Failed to send inscription confirmation email: ' . $e->getMessage());
            }

            return $this->successResponse($inscription, 'Inscription créée avec succès', 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return $this->errorResponse('Erreur lors de l\'inscription: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Display the specified inscription
     */
    public function show(Request $request, Inscription $inscription)
    {
        // Check access
        if ($request->user()->role === 'utilisateur' && $inscription->user_id !== $request->user()->id) {
            return $this->errorResponse('Accès non autorisé', 403);
        }

        $inscription->load(['user', 'formation', 'horaire.formateur.user', 'horaire.salle', 'paiement', 'certificat']);

        return $this->successResponse($inscription, 'Inscription récupérée');
    }

    /**
     * Update inscription status
     */
    public function updateStatus(Request $request, Inscription $inscription)
    {
        $validator = Validator::make($request->all(), [
            'statut' => 'required|in:en_attente,confirmee,annulee,terminee',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $oldStatut = $inscription->statut;
        $newStatut = $request->statut;

        // If cancelling, restore available places
        if ($newStatut === 'annulee' && $oldStatut !== 'annulee') {
            $inscription->formation->incrementPlaces();
        }

        // If un-cancelling, decrement available places
        if ($oldStatut === 'annulee' && $newStatut !== 'annulee') {
            if (!$inscription->formation->hasAvailablePlaces()) {
                return $this->errorResponse('Plus de places disponibles', 400);
            }
            $inscription->formation->decrementPlaces();
        }

        $inscription->update(['statut' => $newStatut]);

        return $this->successResponse($inscription->fresh(), 'Statut mis à jour avec succès');
    }

    /**
     * Cancel inscription
     */
    public function cancel(Request $request, Inscription $inscription)
    {
        // Check access for regular users
        if ($request->user()->role === 'utilisateur' && $inscription->user_id !== $request->user()->id) {
            return $this->errorResponse('Accès non autorisé', 403);
        }

        if ($inscription->statut === 'annulee') {
            return $this->errorResponse('Cette inscription est déjà annulée', 400);
        }

        if ($inscription->statut === 'terminee') {
            return $this->errorResponse('Impossible d\'annuler une inscription terminée', 400);
        }

        $inscription->cancel();

        return $this->successResponse($inscription->fresh(), 'Inscription annulée avec succès');
    }

    /**
     * Get user's inscription history
     */
    public function history(Request $request)
    {
        $user = $request->user();

        $inscriptions = Inscription::where('user_id', $user->id)
            ->with(['formation', 'horaire.formateur.user', 'horaire.salle', 'paiement', 'certificat'])
            ->orderBy('created_at', 'desc')
            ->get();

        return $this->successResponse($inscriptions, 'Historique des inscriptions récupéré');
    }

    /**
     * Get inscription statistics
     */
    public function statistics(Request $request)
    {
        $stats = [
            'total' => Inscription::count(),
            'en_attente' => Inscription::where('statut', 'en_attente')->count(),
            'confirmees' => Inscription::where('statut', 'confirmee')->count(),
            'annulees' => Inscription::where('statut', 'annulee')->count(),
            'terminees' => Inscription::where('statut', 'terminee')->count(),
            'en_ligne' => Inscription::where('mode_paiement', 'en_ligne')->count(),
            'sur_place' => Inscription::where('mode_paiement', 'sur_place')->count(),
            'ce_mois' => Inscription::whereMonth('created_at', now()->month)
                                    ->whereYear('created_at', now()->year)
                                    ->count(),
            'revenus_total' => Inscription::where('statut', '!=', 'annulee')->sum('montant'),
            'par_formation' => Inscription::where('statut', '!=', 'annulee')
                ->with('formation:id,titre')
                ->get()
                ->groupBy('formation.titre')
                ->map(fn($items) => $items->count()),
        ];

        return $this->successResponse($stats, 'Statistiques des inscriptions');
    }

    /**
     * Remove the specified inscription (admin only)
     */
    public function destroy(Inscription $inscription)
    {
        if ($inscription->statut !== 'annulee') {
            $inscription->formation->incrementPlaces();
        }

        $inscription->delete();

        return $this->successResponse(null, 'Inscription supprimée avec succès');
    }
}
