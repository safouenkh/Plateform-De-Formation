<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Formateur;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class UserController extends Controller
{
    /**
     * Display a listing of users
     */
    public function index(Request $request)
    {
        $query = User::query();

        // Filter by role
        if ($request->has('role') && $request->role) {
            $query->where('role', $request->role);
        }

        // Filter by status
        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        // Search
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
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
        $users = $query->paginate($perPage);

        return $this->successResponse($users, 'Liste des utilisateurs récupérée');
    }

    /**
     * Store a newly created user
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => ['required', Password::min(8)],
            'role' => 'required|in:admin,formateur,utilisateur',
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string|max:255',
            'ville' => 'nullable|string|max:100',
            'date_naissance' => 'nullable|date|before:today',
            'is_active' => 'boolean',
            // Formateur specific fields
            'specialite' => 'required_if:role,formateur|string|max:255',
            'bio' => 'nullable|string',
            'niveau_experience' => 'nullable|in:debutant,intermediaire,expert',
            'competences' => 'nullable|array',
            'tarif_horaire' => 'nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $user = User::create([
            'nom' => $request->nom,
            'prenom' => $request->prenom,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'telephone' => $request->telephone,
            'adresse' => $request->adresse,
            'ville' => $request->ville,
            'date_naissance' => $request->date_naissance,
            'is_active' => $request->get('is_active', true),
        ]);

        // Create formateur profile if role is formateur
        if ($request->role === 'formateur') {
            Formateur::create([
                'user_id' => $user->id,
                'specialite' => $request->specialite,
                'bio' => $request->bio,
                'niveau_experience' => $request->get('niveau_experience', 'intermediaire'),
                'competences' => $request->competences,
                'tarif_horaire' => $request->tarif_horaire,
            ]);
            $user->load('formateur');
        }

        return $this->successResponse($user, 'Utilisateur créé avec succès', 201);
    }

    /**
     * Display the specified user
     */
    public function show(User $user)
    {
        // Load related data
        if ($user->role === 'formateur') {
            $user->load('formateur');
        }
        
        $user->load(['inscriptions.formation', 'certificats']);

        return $this->successResponse($user, 'Utilisateur récupéré');
    }

    /**
     * Update the specified user
     */
    public function update(Request $request, User $user)
    {
        $validator = Validator::make($request->all(), [
            'nom' => 'sometimes|string|max:255',
            'prenom' => 'sometimes|string|max:255',
            'email' => 'sometimes|string|email|max:255|unique:users,email,' . $user->id,
            'password' => ['sometimes', Password::min(8)],
            'role' => 'sometimes|in:admin,formateur,utilisateur',
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string|max:255',
            'ville' => 'nullable|string|max:100',
            'date_naissance' => 'nullable|date|before:today',
            'is_active' => 'boolean',
            // Formateur specific fields
            'specialite' => 'sometimes|string|max:255',
            'bio' => 'nullable|string',
            'niveau_experience' => 'nullable|in:debutant,intermediaire,expert',
            'competences' => 'nullable|array',
            'tarif_horaire' => 'nullable|numeric|min:0',
            'disponible' => 'boolean',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $data = $request->only([
            'nom', 'prenom', 'email', 'role', 'telephone', 
            'adresse', 'ville', 'date_naissance', 'is_active'
        ]);

        if ($request->has('password')) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);

        // Handle formateur profile
        if ($user->role === 'formateur') {
            $formateurData = $request->only([
                'specialite', 'bio', 'niveau_experience', 
                'competences', 'tarif_horaire', 'disponible'
            ]);
            
            if ($user->formateur) {
                $user->formateur->update($formateurData);
            } else {
                Formateur::create(array_merge($formateurData, ['user_id' => $user->id]));
            }
            $user->load('formateur');
        }

        return $this->successResponse($user->fresh(), 'Utilisateur mis à jour avec succès');
    }

    /**
     * Remove the specified user
     */
    public function destroy(User $user)
    {
        // Prevent self-deletion
        if ($user->id === auth()->id()) {
            return $this->errorResponse('Vous ne pouvez pas supprimer votre propre compte', 400);
        }

        $user->delete();

        return $this->successResponse(null, 'Utilisateur supprimé avec succès');
    }

    /**
     * Get users statistics
     */
    public function statistics()
    {
        $stats = [
            'total' => User::count(),
            'admins' => User::where('role', 'admin')->count(),
            'formateurs' => User::where('role', 'formateur')->count(),
            'utilisateurs' => User::where('role', 'utilisateur')->count(),
            'actifs' => User::where('is_active', true)->count(),
            'inactifs' => User::where('is_active', false)->count(),
            'nouveaux_ce_mois' => User::whereMonth('created_at', now()->month)
                                      ->whereYear('created_at', now()->year)
                                      ->count(),
        ];

        return $this->successResponse($stats, 'Statistiques des utilisateurs');
    }

    /**
     * Toggle user active status
     */
    public function toggleActive(User $user)
    {
        $user->update(['is_active' => !$user->is_active]);

        $status = $user->is_active ? 'activé' : 'désactivé';
        return $this->successResponse($user, "Utilisateur {$status} avec succès");
    }

    /**
     * Get all formateurs
     */
    public function formateurs(Request $request)
    {
        $query = Formateur::with('user');

        if ($request->has('disponible')) {
            $query->where('disponible', $request->boolean('disponible'));
        }

        if ($request->has('specialite')) {
            $query->where('specialite', 'like', "%{$request->specialite}%");
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('user', function ($q) use ($search) {
                $q->where('nom', 'like', "%{$search}%")
                    ->orWhere('prenom', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $perPage = $request->get('per_page', 15);
        $formateurs = $query->paginate($perPage);

        return $this->successResponse($formateurs, 'Liste des formateurs récupérée');
    }
}
