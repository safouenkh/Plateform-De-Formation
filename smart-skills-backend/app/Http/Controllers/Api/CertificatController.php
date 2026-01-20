<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Certificat;
use App\Models\Inscription;
use App\Models\User;
use App\Services\CertificatPdfService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Barryvdh\DomPDF\Facade\Pdf;

class CertificatController extends Controller
{
    /**
     * Display a listing of certificats
     */
    public function index(Request $request)
    {
        $query = Certificat::with(['user', 'formation', 'inscription']);

        // Filter by user (for regular users)
        if ($request->user()->role === 'utilisateur') {
            $query->where('user_id', $request->user()->id);
        }

        // Filter by formation
        if ($request->has('formation_id')) {
            $query->where('formation_id', $request->formation_id);
        }

        // Filter by user
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Search by name
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nom_beneficiaire', 'like', "%{$search}%")
                    ->orWhere('prenom_beneficiaire', 'like', "%{$search}%")
                    ->orWhere('numero_certificat', 'like', "%{$search}%");
            });
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = $request->get('per_page', 15);
        $certificats = $query->paginate($perPage);

        return $this->successResponse($certificats, 'Liste des certificats récupérée');
    }

    /**
     * Store a newly created certificat
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'inscription_id' => 'required|exists:inscriptions,id',
            'nom_beneficiaire' => 'required|string|max:255',
            'prenom_beneficiaire' => 'required|string|max:255',
            'type_formation' => 'required|string|max:255',
            'niveau' => 'required|in:debutant,intermediaire,avance',
            'note_finale' => 'nullable|numeric|min:0|max:20',
        ], [
            'inscription_id.required' => 'L\'inscription est obligatoire',
            'nom_beneficiaire.required' => 'Le nom est obligatoire',
            'prenom_beneficiaire.required' => 'Le prénom est obligatoire',
            'type_formation.required' => 'Le type de formation est obligatoire',
            'niveau.required' => 'Le niveau est obligatoire',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $inscription = Inscription::with(['formation', 'user'])->findOrFail($request->inscription_id);

        // Verify inscription is completed
        if ($inscription->statut !== 'terminee') {
            return $this->errorResponse('L\'inscription doit être terminée pour générer un certificat', 400);
        }

        // Check if certificate already exists
        if (Certificat::where('inscription_id', $request->inscription_id)->exists()) {
            return $this->errorResponse('Un certificat existe déjà pour cette inscription', 400);
        }

        // Calculate mention from note
        $mention = Certificat::getMentionFromNote($request->note_finale);

        $certificat = Certificat::create([
            'user_id' => $inscription->user_id,
            'formation_id' => $inscription->formation_id,
            'inscription_id' => $inscription->id,
            'date_emission' => now(),
            'nom_beneficiaire' => $request->nom_beneficiaire,
            'prenom_beneficiaire' => $request->prenom_beneficiaire,
            'type_formation' => $request->type_formation,
            'niveau' => $request->niveau,
            'duree_formation' => $inscription->formation->duree_heures,
            'note_finale' => $request->note_finale,
            'mention' => $mention,
        ]);

        // Generate content
        $certificat->update(['contenu' => $certificat->generateContent()]);

        return $this->successResponse($certificat, 'Certificat créé avec succès', 201);
    }

    /**
     * Display the specified certificat
     */
    public function show(Request $request, Certificat $certificat)
    {
        // Check access for regular users
        if ($request->user()->role === 'utilisateur' && $certificat->user_id !== $request->user()->id) {
            return $this->errorResponse('Accès non autorisé', 403);
        }

        $certificat->load(['user', 'formation', 'inscription']);

        return $this->successResponse($certificat, 'Certificat récupéré');
    }

    /**
     * Update the specified certificat
     */
    public function update(Request $request, Certificat $certificat)
    {
        $validator = Validator::make($request->all(), [
            'nom_beneficiaire' => 'sometimes|string|max:255',
            'prenom_beneficiaire' => 'sometimes|string|max:255',
            'type_formation' => 'sometimes|string|max:255',
            'niveau' => 'sometimes|in:debutant,intermediaire,avance',
            'note_finale' => 'nullable|numeric|min:0|max:20',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $data = $request->only(['nom_beneficiaire', 'prenom_beneficiaire', 'type_formation', 'niveau', 'note_finale']);

        // Recalculate mention if note changed
        if ($request->has('note_finale')) {
            $data['mention'] = Certificat::getMentionFromNote($request->note_finale);
        }

        $certificat->update($data);

        // Regenerate content
        $certificat->update(['contenu' => $certificat->generateContent()]);

        return $this->successResponse($certificat->fresh(), 'Certificat mis à jour avec succès');
    }

    /**
     * Generate and download PDF certificate
     */
    public function downloadPdf(Request $request, Certificat $certificat)
    {
        // Check access for regular users
        if ($request->user()->role === 'utilisateur' && $certificat->user_id !== $request->user()->id) {
            return $this->errorResponse('Accès non autorisé', 403);
        }

        $certificat->load(['formation']);

        // Generate PDF
        $pdf = PDF::loadView('pdf.certificat', [
            'certificat' => $certificat,
        ]);

        $pdf->setPaper('A4', 'landscape');

        // Save PDF file
        $filename = 'certificat_' . $certificat->numero_certificat . '.pdf';
        $path = 'uploads/certificats/' . $filename;
        
        if (!file_exists(public_path('uploads/certificats'))) {
            mkdir(public_path('uploads/certificats'), 0755, true);
        }
        
        $pdf->save(public_path($path));

        // Update certificat with file path
        $certificat->update(['fichier_pdf' => $path]);

        return $pdf->download($filename);
    }

    /**
     * Generate certificate for a user (formateur)
     */
    public function generateForUser(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
            'type_formation' => 'required|string|max:255',
            'niveau' => 'required|in:debutant,intermediaire,avance',
            'duree_formation' => 'required|integer|min:1',
            'note_finale' => 'nullable|numeric|min:0|max:20',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $user = User::findOrFail($request->user_id);
        $mention = Certificat::getMentionFromNote($request->note_finale);

        $certificat = Certificat::create([
            'user_id' => $user->id,
            'formation_id' => null, // Manual certificate
            'inscription_id' => null,
            'date_emission' => now(),
            'nom_beneficiaire' => $user->nom,
            'prenom_beneficiaire' => $user->prenom,
            'type_formation' => $request->type_formation,
            'niveau' => $request->niveau,
            'duree_formation' => $request->duree_formation,
            'note_finale' => $request->note_finale,
            'mention' => $mention,
        ]);

        $certificat->update(['contenu' => $certificat->generateContent()]);

        return $this->successResponse($certificat, 'Certificat généré avec succès', 201);
    }

    /**
     * Remove the specified certificat
     */
    public function destroy(Certificat $certificat)
    {
        // Delete PDF file if exists
        if ($certificat->fichier_pdf && file_exists(public_path($certificat->fichier_pdf))) {
            unlink(public_path($certificat->fichier_pdf));
        }

        $certificat->delete();

        return $this->successResponse(null, 'Certificat supprimé avec succès');
    }

    /**
     * Verify certificate by number
     */
    public function verify(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'numero_certificat' => 'required|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Erreur de validation', 422, $validator->errors());
        }

        $certificat = Certificat::where('numero_certificat', $request->numero_certificat)
            ->with(['formation'])
            ->first();

        if (!$certificat) {
            return $this->errorResponse('Certificat non trouvé', 404);
        }

        return $this->successResponse([
            'valid' => true,
            'certificat' => [
                'numero' => $certificat->numero_certificat,
                'nom' => $certificat->full_name,
                'formation' => $certificat->type_formation,
                'niveau' => $certificat->niveau,
                'date_emission' => $certificat->date_emission->format('d/m/Y'),
                'mention' => $certificat->mention,
            ]
        ], 'Certificat vérifié');
    }
}
