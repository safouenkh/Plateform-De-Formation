<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Salle;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SalleController extends Controller
{
    /**
     * Display a listing of salles
     */
    public function index(Request $request)
    {
        $query = Salle::query();

        // Filter by status
        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        // Filter by minimum capacity
        if ($request->has('capacite_min')) {
            $query->where('capacite', '>=', $request->capacite_min);
        }

        // Search
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nom', 'like', "%{$search}%")
                    ->orWhere('localisation', 'like', "%{$search}%");
            });
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'nom');
        $sortOrder = $request->get('sort_order', 'asc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination or all
        if ($request->has('all') && $request->boolean('all')) {
            $salles = $query->get();
        } else {
            $perPage = $request->get('per_page', 15);
            $salles = $query->paginate($perPage);
        }

        return $this->successResponse($salles, 'Liste des salles récupérée');
    }

    /**
     * Store a newly created salle
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nom' => 'required|string|max:255|unique:salles',
            'localisation' => 'nullable|string|max:255',
            'capacite' => 'required|integer|min:1',
            'equipements' => 'nullable|string',
            'is_active' => 'boolean',
        ], [
            'nom.required' => 'Le nom est obligatoire',
            'nom.unique' => 'Ce nom de salle existe déjà',
            'capacite.required' => 'La capacité est obligatoire',
            'capacite.min' => 'La capacité doit être au moins 1',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $salle = Salle::create($request->all());

        return $this->successResponse($salle, 'Salle créée avec succès', 201);
    }

    /**
     * Display the specified salle
     */
    public function show(Salle $salle)
    {
        $salle->load(['horaires' => function ($query) {
            $query->upcoming()->with(['formation', 'formateur.user']);
        }]);

        return $this->successResponse($salle, 'Salle récupérée');
    }

    /**
     * Update the specified salle
     */
    public function update(Request $request, Salle $salle)
    {
        $validator = Validator::make($request->all(), [
            'nom' => 'sometimes|string|max:255|unique:salles,nom,' . $salle->id,
            'localisation' => 'nullable|string|max:255',
            'capacite' => 'sometimes|integer|min:1',
            'equipements' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $salle->update($request->all());

        return $this->successResponse($salle->fresh(), 'Salle mise à jour avec succès');
    }

    /**
     * Remove the specified salle
     */
    public function destroy(Salle $salle)
    {
        // Check if salle has upcoming horaires
        $upcomingHoraires = $salle->horaires()
            ->where('date_debut', '>=', now())
            ->whereIn('statut', ['planifie', 'en_cours'])
            ->count();

        if ($upcomingHoraires > 0) {
            return $this->errorResponse(
                'Impossible de supprimer cette salle car elle a des sessions planifiées',
                400
            );
        }

        $salle->delete();

        return $this->successResponse(null, 'Salle supprimée avec succès');
    }

    /**
     * Check salle availability
     */
    public function checkAvailability(Request $request, Salle $salle)
    {
        $validator = Validator::make($request->all(), [
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after_or_equal:date_debut',
            'heure_debut' => 'required|date_format:H:i',
            'heure_fin' => 'required|date_format:H:i|after:heure_debut',
            'exclude_horaire_id' => 'nullable|integer|exists:horaires,id',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $available = $salle->isAvailable(
            $request->date_debut,
            $request->date_fin,
            $request->heure_debut,
            $request->heure_fin,
            $request->exclude_horaire_id
        );

        return $this->successResponse([
            'available' => $available,
            'salle' => $salle
        ], $available ? 'Salle disponible' : 'Salle non disponible');
    }

    /**
     * Get available salles for a specific period
     */
    public function getAvailable(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after_or_equal:date_debut',
            'heure_debut' => 'required|date_format:H:i',
            'heure_fin' => 'required|date_format:H:i|after:heure_debut',
            'capacite_min' => 'nullable|integer|min:1',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $query = Salle::active();

        if ($request->has('capacite_min')) {
            $query->minCapacity($request->capacite_min);
        }

        $salles = $query->get()->filter(function ($salle) use ($request) {
            return $salle->isAvailable(
                $request->date_debut,
                $request->date_fin,
                $request->heure_debut,
                $request->heure_fin
            );
        })->values();

        return $this->successResponse($salles, 'Salles disponibles récupérées');
    }

    /**
     * Toggle salle active status
     */
    public function toggleActive(Salle $salle)
    {
        $salle->update(['is_active' => !$salle->is_active]);

        $status = $salle->is_active ? 'activée' : 'désactivée';
        return $this->successResponse($salle, "Salle {$status} avec succès");
    }
}
