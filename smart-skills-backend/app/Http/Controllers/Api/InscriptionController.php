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
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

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

        // Filter by formateur (only see inscriptions for their own sessions)
        if ($request->has('as_formateur') && $request->as_formateur && $request->user()->role === 'formateur') {
            $query->whereHas('horaire', function ($q) use ($request) {
                $q->where('formateur_id', $request->user()->formateur->id);
            });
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
                'statut' => $request->mode_paiement === 'en_ligne' ? 'confirmee' : 'en_attente',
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
            } catch (\Throwable $e) {
                // Log error but don't fail the response
                Log::error('Failed to send inscription confirmation email: ' . $e->getMessage());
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
     * Upload digitalized certificate for inscription
     */
    public function uploadCertificat(Request $request, Inscription $inscription)
    {
        $validator = Validator::make($request->all(), [
            'certificat' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120', // 5MB max
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        // Check permission: only formateur of the session or admin
        $user = $request->user();
        $isAuthorized = $user->role === 'admin';
        
        if (!$isAuthorized && $user->role === 'formateur') {
            $isAuthorized = $inscription->horaire && $inscription->horaire->formateur_id === $user->formateur?->id;
        }

        if (!$isAuthorized) {
            return $this->errorResponse('Non autorisé', 403);
        }

        if ($request->hasFile('certificat')) {
            // Delete old file if exists
            if ($inscription->certificat_path) {
                Storage::disk('public')->delete($inscription->certificat_path);
            }

            $path = $request->file('certificat')->store('certificats', 'public');
            $inscription->update(['certificat_path' => $path]);
            
            return $this->successResponse($inscription->fresh(), 'Certificat téléchargé avec succès');
        }

        return $this->errorResponse('Fichier manquant', 400);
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
        $currentMonth = now()->month;
        $currentYear = now()->year;

        // Optimized query to get all basic counts and totals in one go
        $inscriptionsStats = Inscription::selectRaw("
            COUNT(*) as total,
            SUM(CASE WHEN statut = 'en_attente' THEN 1 ELSE 0 END) as en_attente,
            SUM(CASE WHEN statut = 'confirmee' THEN 1 ELSE 0 END) as confirmees,
            SUM(CASE WHEN statut = 'annulee' THEN 1 ELSE 0 END) as annulees,
            SUM(CASE WHEN statut = 'terminee' THEN 1 ELSE 0 END) as terminees,
            SUM(CASE WHEN mode_paiement = 'en_ligne' THEN 1 ELSE 0 END) as en_ligne,
            SUM(CASE WHEN mode_paiement = 'sur_place' THEN 1 ELSE 0 END) as sur_place,
            SUM(CASE WHEN MONTH(created_at) = ? AND YEAR(created_at) = ? THEN 1 ELSE 0 END) as ce_mois,
            SUM(CASE WHEN statut != 'annulee' THEN montant ELSE 0 END) as revenus_total
        ", [$currentMonth, $currentYear])->first();

        // Optimized query for formations breakdown
        $parFormation = Inscription::where('statut', '!=', 'annulee')
            ->join('formations', 'inscriptions.formation_id', '=', 'formations.id')
            ->selectRaw('formations.titre, COUNT(*) as count')
            ->groupBy('formations.titre')
            ->pluck('count', 'titre');

        $stats = [
            'total' => (int) $inscriptionsStats->total,
            'en_attente' => (int) $inscriptionsStats->en_attente,
            'confirmees' => (int) $inscriptionsStats->confirmees,
            'annulees' => (int) $inscriptionsStats->annulees,
            'terminees' => (int) $inscriptionsStats->terminees,
            'en_ligne' => (int) $inscriptionsStats->en_ligne,
            'sur_place' => (int) $inscriptionsStats->sur_place,
            'ce_mois' => (int) $inscriptionsStats->ce_mois,
            'revenus_total' => (float) $inscriptionsStats->revenus_total,
            'par_formation' => $parFormation,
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
