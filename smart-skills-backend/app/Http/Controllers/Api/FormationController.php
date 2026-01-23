<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Formation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

class FormationController extends Controller
{
    /**
     * Display a listing of formations
     */
    public function index(Request $request)
    {
        $query = Formation::with(['horaires' => function($q) {
            $q->where('statut', 'planifie')->where('date_debut', '>=', now()->toDateString())->orderBy('date_debut');
        }, 'horaires.formateur.user', 'horaires.salle']);

        // Filter by category
        if ($request->has('categorie') && $request->categorie) {
            $query->where('categorie', $request->categorie);
        }

        // Filter by niveau
        if ($request->has('niveau') && $request->niveau) {
            $query->where('niveau', $request->niveau);
        }

        // Filter by status
        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        // Filter by featured
        if ($request->has('is_featured')) {
            $query->where('is_featured', $request->boolean('is_featured'));
        }

        // Filter by availability
        if ($request->has('available') && $request->boolean('available')) {
            $query->where('places_disponibles', '>', 0);
        }

        // Price range
        if ($request->has('prix_min')) {
            $query->where('prix', '>=', $request->prix_min);
        }
        if ($request->has('prix_max')) {
            $query->where('prix', '<=', $request->prix_max);
        }

        // Search
        if ($request->has('search') && $request->search) {
            $query->search($request->search);
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = $request->get('per_page', 12);
        $formations = $query->paginate($perPage);

        return $this->successResponse($formations, 'Liste des formations récupérée');
    }

    /**
     * Store a newly created formation
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'categorie' => 'required|string|max:100',
            'niveau' => 'required|in:debutant,intermediaire,avance',
            'duree_heures' => 'required|integer|min:1',
            'prix' => 'required|numeric|min:0',
            'places_max' => 'required|integer|min:1',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'prerequis' => 'nullable|array',
            'objectifs' => 'nullable|array',
            'programme' => 'nullable|array',
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
        ], [
            'titre.required' => 'Le titre est obligatoire',
            'description.required' => 'La description est obligatoire',
            'categorie.required' => 'La catégorie est obligatoire',
            'niveau.required' => 'Le niveau est obligatoire',
            'duree_heures.required' => 'La durée est obligatoire',
            'prix.required' => 'Le prix est obligatoire',
            'places_max.required' => 'Le nombre de places est obligatoire',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $data = $request->except('image');
        $data['places_disponibles'] = $request->places_max;

        // Handle image upload
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $filename = time() . '_formation.' . $image->getClientOriginalExtension();
            $image->move(public_path('uploads/formations'), $filename);
            $data['image'] = 'uploads/formations/' . $filename;
        }

        $formation = Formation::create($data);

        return $this->successResponse($formation, 'Formation créée avec succès', 201);
    }

    /**
     * Display the specified formation
     */
    public function show(Formation $formation)
    {
        $formation->load([
            'horaires' => function($q) {
                $q->where('statut', 'planifie')->where('date_debut', '>=', now()->toDateString())->orderBy('date_debut');
            },
            'horaires.formateur.user',
            'horaires.salle',
            'inscriptions' => function ($query) {
                $query->where('statut', '!=', 'annulee');
            }
        ]);

        return $this->successResponse($formation, 'Formation récupérée');
    }

    /**
     * Update the specified formation
     */
    public function update(Request $request, Formation $formation)
    {
        $validator = Validator::make($request->all(), [
            'titre' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'categorie' => 'sometimes|string|max:100',
            'niveau' => 'sometimes|in:debutant,intermediaire,avance',
            'duree_heures' => 'sometimes|integer|min:1',
            'prix' => 'sometimes|numeric|min:0',
            'places_max' => 'sometimes|integer|min:1',
            'places_disponibles' => 'sometimes|integer|min:0',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'prerequis' => 'nullable|array',
            'objectifs' => 'nullable|array',
            'programme' => 'nullable|array',
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $data = $request->except('image');

        // Handle image upload
        if ($request->hasFile('image')) {
            // Delete old image if exists
            if ($formation->image && file_exists(public_path($formation->image))) {
                unlink(public_path($formation->image));
            }

            $image = $request->file('image');
            $filename = time() . '_formation.' . $image->getClientOriginalExtension();
            $image->move(public_path('uploads/formations'), $filename);
            $data['image'] = 'uploads/formations/' . $filename;
        }

        $formation->update($data);

        return $this->successResponse($formation->fresh(), 'Formation mise à jour avec succès');
    }

    /**
     * Remove the specified formation
     */
    public function destroy(Formation $formation)
    {
        // Check if formation has active inscriptions
        $activeInscriptions = $formation->inscriptions()
            ->whereIn('statut', ['en_attente', 'confirmee'])
            ->count();

        if ($activeInscriptions > 0) {
            return $this->errorResponse(
                'Impossible de supprimer cette formation car elle a des inscriptions actives',
                400
            );
        }

        // Delete image if exists
        if ($formation->image && file_exists(public_path($formation->image))) {
            unlink(public_path($formation->image));
        }

        $formation->delete();

        return $this->successResponse(null, 'Formation supprimée avec succès');
    }

    /**
     * Get formation categories
     */
    public function categories()
    {
        $categories = Formation::distinct()
            ->pluck('categorie')
            ->filter()
            ->values();

        return $this->successResponse($categories, 'Catégories récupérées');
    }

    /**
     * Get featured formations
     */
    public function featured()
    {
        $formations = Formation::active()
            ->featured()
            ->with(['horaires' => function($q) {
                $q->where('statut', 'planifie')->where('date_debut', '>=', now()->toDateString())->orderBy('date_debut');
            }, 'horaires.formateur.user'])
            ->take(6)
            ->get();

        return $this->successResponse($formations, 'Formations à la une récupérées');
    }

    /**
     * Get formation statistics
     */
    public function statistics()
    {
        // Consolidate basic counts and sums into one query
        $formationStats = Formation::selectRaw("
            COUNT(*) as total,
            SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as actives,
            SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) as inactives,
            SUM(places_max) as places_totales,
            SUM(places_disponibles) as places_disponibles,
            SUM(CASE WHEN is_active = 1 THEN prix * (places_max - places_disponibles) ELSE 0 END) as revenus_potentiels
        ")->first();

        $parCategorie = Formation::groupBy('categorie')
            ->selectRaw('categorie, count(*) as count')
            ->pluck('count', 'categorie');

        $parNiveau = Formation::groupBy('niveau')
            ->selectRaw('niveau, count(*) as count')
            ->pluck('count', 'niveau');

        $stats = [
            'total' => (int) $formationStats->total,
            'actives' => (int) $formationStats->actives,
            'inactives' => (int) $formationStats->inactives,
            'places_totales' => (int) $formationStats->places_totales,
            'places_disponibles' => (int) $formationStats->places_disponibles,
            'par_categorie' => $parCategorie,
            'par_niveau' => $parNiveau,
            'revenus_potentiels' => (float) ($formationStats->revenus_potentiels ?? 0),
        ];

        return $this->successResponse($stats, 'Statistiques des formations');
    }

    /**
     * Toggle formation active status
     */
    public function toggleActive(Formation $formation)
    {
        $formation->update(['is_active' => !$formation->is_active]);

        $status = $formation->is_active ? 'activée' : 'désactivée';
        return $this->successResponse($formation, "Formation {$status} avec succès");
    }

    /**
     * Toggle formation featured status
     */
    public function toggleFeatured(Formation $formation)
    {
        $formation->update(['is_featured' => !$formation->is_featured]);

        $status = $formation->is_featured ? 'mise en avant' : 'retirée de la mise en avant';
        return $this->successResponse($formation, "Formation {$status} avec succès");
    }
}
