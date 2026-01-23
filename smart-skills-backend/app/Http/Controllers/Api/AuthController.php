<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Formateur;
use App\Mail\BienvenuePlateforme;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;
use Illuminate\Support\Facades\Log;

class AuthController extends Controller
{
    /**
     * Register a new user
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => ['required', 'confirmed', 'min:8'],
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string|max:255',
            'ville' => 'nullable|string|max:100',
            'date_naissance' => 'nullable|date|before:today',
            'role' => 'nullable|in:utilisateur,formateur',
        ], [
            'nom.required' => 'Le nom est obligatoire',
            'prenom.required' => 'Le prénom est obligatoire',
            'email.required' => 'L\'email est obligatoire',
            'email.email' => 'L\'email doit être valide',
            'email.unique' => 'Cet email est déjà utilisé',
            'password.required' => 'Le mot de passe est obligatoire',
            'password.confirmed' => 'La confirmation du mot de passe ne correspond pas',
            'password.min' => 'Le mot de passe doit contenir au moins 8 caractères',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        // Déterminer le rôle (formateur doit être validé par admin, donc on le met en attente)
        $role = $request->role === 'formateur' ? 'formateur' : 'utilisateur';

        if ($request->role === 'formateur') {
            $formateurValidator = Validator::make($request->all(), [
                'specialite' => 'required|string|max:255',
                'bio' => 'nullable|string',
                'experience' => 'nullable|string',
                'tarif_horaire' => 'nullable|numeric|min:0',
                'diplomes' => 'nullable|string',
                'diplomes_fichiers.*' => 'nullable|file|mimes:pdf,jpg,jpeg,png,doc,docx|max:10240',
            ]);

            if ($formateurValidator->fails()) {
                return $this->errorResponse('Erreur de validation profil formateur', 422, $formateurValidator->errors());
            }
        }

        $user = User::create([
            'nom' => $request->nom,
            'prenom' => $request->prenom,
            'email' => $request->email,
            'password' => $request->password,
            'telephone' => $request->telephone,
            'adresse' => $request->adresse,
            'ville' => $request->ville,
            'date_naissance' => $request->date_naissance,
            'role' => $role,
        ]);

        // Créer le profil formateur
        if ($role === 'formateur') {
            $formateur = Formateur::create([
                'user_id' => $user->id,
                'specialite' => $request->specialite,
                'bio' => $request->bio,
                'niveau_experience' => $request->experience ?? 'intermediaire',
                'tarif_horaire' => $request->tarif_horaire,
                'diplomes' => $request->diplomes,
            ]);

            // Gérer les fichiers si présents
            if ($request->hasFile('diplomes_fichiers')) {
                $docs = [];
                foreach ($request->file('diplomes_fichiers') as $file) {
                    $filename = time() . '_diplome_' . $user->id . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                    $path = $file->storeAs('formateur_docs/' . $user->id, $filename, 'public');
                    
                    $docs[] = [
                        'id' => uniqid(),
                        'type' => 'diplome', // Par défaut lors de l'inscription
                        'titre' => $file->getClientOriginalName(),
                        'path' => $path,
                        'url' => asset('storage/' . $path),
                        'date' => now()->toISOString(),
                        'extension' => $file->getClientOriginalExtension(),
                        'size' => $file->getSize()
                    ];
                }
                $formateur->update(['diplomes_fichiers' => $docs]);
            }
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        // Envoyer l'email de bienvenue
        try {
            Mail::to($user->email)->send(new BienvenuePlateforme($user));
        } catch (\Throwable $e) {
            // Log l'erreur mais ne bloque pas l'inscription
            Log::error('Échec de l\'envoi de l\'email de bienvenue: ' . $e->getMessage());
        }

        return $this->successResponse([
            'user' => $user->load('formateur'),
            'token' => $token,
            'token_type' => 'Bearer'
        ], 'Inscription réussie', 201);
    }

    /**
     * Login user
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|string|email',
            'password' => 'required|string',
        ], [
            'email.required' => 'L\'email est obligatoire',
            'email.email' => 'L\'email doit être valide',
            'password.required' => 'Le mot de passe est obligatoire',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return $this->errorResponse('Identifiants incorrects', 401);
        }

        if (!$user->is_active) {
            return $this->errorResponse('Votre compte a été désactivé. Contactez l\'administrateur.', 403);
        }

        // Revoke previous tokens
        $user->tokens()->delete();

        $token = $user->createToken('auth_token')->plainTextToken;

        return $this->successResponse([
            'user' => $user,
            'token' => $token,
            'token_type' => 'Bearer'
        ], 'Connexion réussie');
    }

    /**
     * Logout user
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return $this->successResponse(null, 'Déconnexion réussie');
    }

    /**
     * Get authenticated user
     */
    public function user(Request $request)
    {
        $user = $request->user();
        
        // Load formateur profile if exists
        if ($user->role === 'formateur') {
            $user->load('formateur');
        }

        return $this->successResponse($user, 'Utilisateur récupéré');
    }

    /**
     * Update user profile
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'nom' => 'sometimes|string|max:255',
            'prenom' => 'sometimes|string|max:255',
            'email' => 'sometimes|string|email|max:255|unique:users,email,' . $user->id,
            'telephone' => 'nullable|string|max:20',
            'adresse' => 'nullable|string|max:255',
            'ville' => 'nullable|string|max:100',
            'date_naissance' => 'nullable|date|before:today',
            'photo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            // Formateur fields
            'specialite' => 'nullable|string|max:255',
            'bio' => 'nullable|string',
            'experience' => 'nullable|string',
            'tarif_horaire' => 'nullable|numeric|min:0',
            'diplomes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $userData = $request->only(['nom', 'prenom', 'email', 'telephone', 'adresse', 'ville', 'date_naissance']);

        if ($request->hasFile('photo')) {
            $photo = $request->file('photo');
            $filename = time() . '_' . $user->id . '.' . $photo->getClientOriginalExtension();
            $photo->move(public_path('uploads/photos'), $filename);
            $userData['photo'] = 'uploads/photos/' . $filename;
        }

        $user->update($userData);

        // Update Formateur profile if exists
        if ($user->role === 'formateur' && $user->formateur) {
            $formateurData = $request->only(['specialite', 'bio', 'experience', 'tarif_horaire', 'diplomes']);
            if ($request->has('experience')) {
                $formateurData['niveau_experience'] = $request->experience;
            }
            $user->formateur->update($formateurData);
            $user->load('formateur');
        }

        return $this->successResponse($user->fresh(['formateur']), 'Profil mis à jour avec succès');
    }

    /**
     * Upload formateur documents (diplomas, CV, etc.)
     */
    public function uploadFormateurDocument(Request $request)
    {
        $user = $request->user();
        if ($user->role !== 'formateur' || !$user->formateur) {
            return $this->errorResponse('Non autorisé', 403);
        }

        $validator = Validator::make($request->all(), [
            'document' => 'required|file|mimes:pdf,jpg,jpeg,png,doc,docx|max:10240', // 10MB
            'type' => 'required|string|in:diplome,cv,certification',
            'titre' => 'required|string|max:255',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        if ($request->hasFile('document')) {
            $file = $request->file('document');
            $type = $request->type;
            $titre = $request->titre;
            
            $filename = time() . '_' . $type . '_' . $user->id . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('formateur_docs/' . $user->id, $filename, 'public');
            
            $formateur = $user->formateur;
            $docs = $formateur->diplomes_fichiers ?? [];
            
            $docs[] = [
                'id' => uniqid(),
                'type' => $type,
                'titre' => $titre,
                'path' => $path,
                'url' => asset('storage/' . $path),
                'date' => now()->toISOString(),
                'extension' => $file->getClientOriginalExtension(),
                'size' => $file->getSize()
            ];
            
            $formateur->update(['diplomes_fichiers' => $docs]);
            
            return $this->successResponse($formateur->fresh(), 'Document téléversé avec succès');
        }

        return $this->errorResponse('Fichier manquant', 400);
    }

    /**
     * Delete formateur document
     */
    public function deleteFormateurDocument(Request $request, $documentId)
    {
        $user = $request->user();
        if ($user->role !== 'formateur' || !$user->formateur) {
            return $this->errorResponse('Non autorisé', 403);
        }

        $formateur = $user->formateur;
        $docs = $formateur->diplomes_fichiers ?? [];
        
        $docIndex = -1;
        foreach ($docs as $index => $doc) {
            if ($doc['id'] === $documentId) {
                $docIndex = $index;
                break;
            }
        }

        if ($docIndex === -1) {
            return $this->errorResponse('Document non trouvé', 404);
        }

        // Delete file
        \Illuminate\Support\Facades\Storage::disk('public')->delete($docs[$docIndex]['path']);

        // Remove from array
        array_splice($docs, $docIndex, 1);
        $formateur->update(['diplomes_fichiers' => $docs]);

        return $this->successResponse($formateur->fresh(), 'Document supprimé avec succès');
    }

    /**
     * Update password
     */
    public function updatePassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required|string',
            'password' => ['required', 'confirmed', Password::min(8)->mixedCase()->numbers()],
        ], [
            'current_password.required' => 'Le mot de passe actuel est obligatoire',
            'password.required' => 'Le nouveau mot de passe est obligatoire',
            'password.confirmed' => 'La confirmation du mot de passe ne correspond pas',
            'password.min' => 'Le mot de passe doit contenir au moins 8 caractères',
            'password.mixed_case' => 'Le mot de passe doit contenir au moins une minuscule et une majuscule',
            'password.numbers' => 'Le mot de passe doit contenir au moins un chiffre',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return $this->errorResponse('Le mot de passe actuel est incorrect', 400);
        }

        $user->update([
            'password' => $request->password
        ]);

        return $this->successResponse(null, 'Mot de passe mis à jour avec succès');
    }

    /**
     * Refresh token
     */
    public function refreshToken(Request $request)
    {
        $user = $request->user();
        
        // Revoke current token
        $request->user()->currentAccessToken()->delete();
        
        // Create new token
        $token = $user->createToken('auth_token')->plainTextToken;

        return $this->successResponse([
            'token' => $token,
            'token_type' => 'Bearer'
        ], 'Token rafraîchi');
    }
}
