<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class FormationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'categorie' => 'required|string|max:100',
            'niveau' => 'required|in:debutant,intermediaire,avance',
            'duree_heures' => 'required|integer|min:1',
            'prix' => 'required|numeric|min:0',
            'places_max' => 'required|integer|min:1',
            'places_disponibles' => 'nullable|integer|min:0',
            'prerequis' => 'nullable|array',
            'objectifs' => 'nullable|array',
            'programme' => 'nullable|array',
            'image' => 'nullable|string',
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'titre.required' => 'Le titre est obligatoire.',
            'description.required' => 'La description est obligatoire.',
            'categorie.required' => 'La catégorie est obligatoire.',
            'niveau.required' => 'Le niveau est obligatoire.',
            'niveau.in' => 'Le niveau doit être débutant, intermédiaire ou avancé.',
            'duree_heures.required' => 'La durée est obligatoire.',
            'duree_heures.min' => 'La durée doit être au moins de 1 heure.',
            'prix.required' => 'Le prix est obligatoire.',
            'prix.min' => 'Le prix ne peut pas être négatif.',
            'places_max.required' => 'Le nombre de places maximum est obligatoire.',
            'places_max.min' => 'Il doit y avoir au moins 1 place.',
        ];
    }
}
