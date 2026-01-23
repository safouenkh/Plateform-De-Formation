<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Horaire;
use App\Models\Formation;
use App\Models\Formateur;
use App\Models\Salle;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class HoraireController extends Controller
{
    /**
     * Display a listing of horaires
     */
    public function index(Request $request)
    {
        $query = Horaire::with(['formation', 'formateur.user', 'salle']);

        // Filter by formation
        if ($request->has('formation_id')) {
            $query->where('formation_id', $request->formation_id);
        }

        // Filter by formateur
        if ($request->has('formateur_id')) {
            $query->where('formateur_id', $request->formateur_id);
        }

        // Filter by connected formateur
        if ($request->has('as_formateur') && $request->boolean('as_formateur') && $request->user()->role === 'formateur') {
            $query->where('formateur_id', $request->user()->formateur->id);
        }

        // Filter by salle
        if ($request->has('salle_id')) {
            $query->where('salle_id', $request->salle_id);
        }

        // Filter by statut
        if ($request->has('statut')) {
            $query->where('statut', $request->statut);
        }

        // Filter by date range
        if ($request->has('date_debut') && $request->has('date_fin')) {
            $query->inDateRange($request->date_debut, $request->date_fin);
        }

        // Filter upcoming only
        if ($request->has('upcoming') && $request->boolean('upcoming')) {
            $query->upcoming();
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'date_debut');
        $sortOrder = $request->get('sort_order', 'asc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = $request->get('per_page', 15);
        $horaires = $query->paginate($perPage);

        return $this->successResponse($horaires, 'Liste des horaires récupérée');
    }

    /**
     * Store a newly created horaire
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'formation_id' => 'required|exists:formations,id',
            'formateur_id' => 'required|exists:formateurs,id',
            'salle_id' => 'required|exists:salles,id',
            'date_debut' => 'required|date|after_or_equal:today',
            'date_fin' => 'required|date|after_or_equal:date_debut',
            'heure_debut' => 'required|date_format:H:i',
            'heure_fin' => 'required|date_format:H:i|after:heure_debut',
            'jour_semaine' => 'nullable|in:lundi,mardi,mercredi,jeudi,vendredi,samedi,dimanche',
            'notes' => 'nullable|string',
        ], [
            'formation_id.required' => 'La formation est obligatoire',
            'formateur_id.required' => 'Le formateur est obligatoire',
            'salle_id.required' => 'La salle est obligatoire',
            'date_debut.required' => 'La date de début est obligatoire',
            'date_fin.required' => 'La date de fin est obligatoire',
            'heure_debut.required' => 'L\'heure de début est obligatoire',
            'heure_fin.required' => 'L\'heure de fin est obligatoire',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        // Check salle availability
        $salle = Salle::find($request->salle_id);
        if (!$salle->isAvailable(
            $request->date_debut,
            $request->date_fin,
            $request->heure_debut,
            $request->heure_fin
        )) {
            return $this->errorResponse('La salle n\'est pas disponible pour cette période', 400);
        }

        // Check formateur availability
        $formateurConflict = Horaire::where('formateur_id', $request->formateur_id)
            ->where(function ($q) use ($request) {
                $q->whereBetween('date_debut', [$request->date_debut, $request->date_fin])
                    ->orWhereBetween('date_fin', [$request->date_debut, $request->date_fin]);
            })
            ->where(function ($q) use ($request) {
                $q->whereBetween('heure_debut', [$request->heure_debut, $request->heure_fin])
                    ->orWhereBetween('heure_fin', [$request->heure_debut, $request->heure_fin]);
            })
            ->whereIn('statut', ['planifie', 'en_cours'])
            ->exists();

        if ($formateurConflict) {
            return $this->errorResponse('Le formateur n\'est pas disponible pour cette période', 400);
        }

        $horaire = Horaire::create([
            'formation_id' => $request->formation_id,
            'formateur_id' => $request->formateur_id,
            'salle_id' => $request->salle_id,
            'date_debut' => $request->date_debut,
            'date_fin' => $request->date_fin,
            'heure_debut' => $request->heure_debut,
            'heure_fin' => $request->heure_fin,
            'jour_semaine' => $request->jour_semaine,
            'statut' => 'planifie',
            'notes' => $request->notes,
        ]);

        $horaire->load(['formation', 'formateur.user', 'salle']);

        return $this->successResponse($horaire, 'Horaire créé avec succès', 201);
    }

    /**
     * Display the specified horaire
     */
    public function show(Horaire $horaire)
    {
        $horaire->load(['formation', 'formateur.user', 'salle', 'inscriptions.user']);

        return $this->successResponse($horaire, 'Horaire récupéré');
    }

    /**
     * Update the specified horaire
     */
    public function update(Request $request, Horaire $horaire)
    {
        $validator = Validator::make($request->all(), [
            'formation_id' => 'sometimes|exists:formations,id',
            'formateur_id' => 'sometimes|exists:formateurs,id',
            'salle_id' => 'sometimes|exists:salles,id',
            'date_debut' => 'sometimes|date',
            'date_fin' => 'sometimes|date|after_or_equal:date_debut',
            'heure_debut' => 'sometimes|date_format:H:i',
            'heure_fin' => 'sometimes|date_format:H:i',
            'jour_semaine' => 'nullable|in:lundi,mardi,mercredi,jeudi,vendredi,samedi,dimanche',
            'statut' => 'sometimes|in:planifie,en_cours,termine,annule',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        // If salle or dates changed, check availability
        $salleId = $request->get('salle_id', $horaire->salle_id);
        $dateDebut = $request->get('date_debut', $horaire->date_debut);
        $dateFin = $request->get('date_fin', $horaire->date_fin);
        $heureDebut = $request->get('heure_debut', $horaire->heure_debut);
        $heureFin = $request->get('heure_fin', $horaire->heure_fin);

        if ($request->has('salle_id') || $request->has('date_debut') || $request->has('date_fin') ||
            $request->has('heure_debut') || $request->has('heure_fin')) {
            
            $salle = Salle::find($salleId);
            if (!$salle->isAvailable($dateDebut, $dateFin, $heureDebut, $heureFin, $horaire->id)) {
                return $this->errorResponse('La salle n\'est pas disponible pour cette période', 400);
            }
        }

        $horaire->update($request->all());

        return $this->successResponse($horaire->fresh()->load(['formation', 'formateur.user', 'salle']), 'Horaire mis à jour avec succès');
    }

    /**
     * Remove the specified horaire
     */
    public function destroy(Horaire $horaire)
    {
        // Check if horaire has inscriptions
        if ($horaire->inscriptions()->whereIn('statut', ['en_attente', 'confirmee'])->count() > 0) {
            return $this->errorResponse(
                'Impossible de supprimer cet horaire car il a des inscriptions actives',
                400
            );
        }

        $horaire->delete();

        return $this->successResponse(null, 'Horaire supprimé avec succès');
    }

    /**
     * Update horaire status
     */
    public function updateStatus(Request $request, Horaire $horaire)
    {
        $validator = Validator::make($request->all(), [
            'statut' => 'required|in:planifie,en_cours,termine,annule',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $horaire->update(['statut' => $request->statut]);

        // If cancelled, handle inscriptions
        if ($request->statut === 'annule') {
            $horaire->inscriptions()->update(['statut' => 'annulee']);
        }

        // If completed, mark inscriptions as completed
        if ($request->statut === 'termine') {
            $horaire->inscriptions()
                ->where('statut', 'confirmee')
                ->update(['statut' => 'terminee']);
        }

        return $this->successResponse($horaire->fresh(), 'Statut mis à jour avec succès');
    }

    /**
     * Get horaires for a formateur
     */
    public function formateurHoraires(Request $request, Formateur $formateur)
    {
        $query = $formateur->horaires()->with(['formation', 'salle', 'inscriptions.user']);

        if ($request->has('upcoming') && $request->boolean('upcoming')) {
            $query->upcoming();
        }

        $horaires = $query->orderBy('date_debut', 'asc')->get();

        return $this->successResponse($horaires, 'Horaires du formateur récupérés');
    }
}
