<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PaiementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'inscription_id' => 'required|exists:inscriptions,id',
            'montant' => 'required|numeric|min:0',
            'methode_paiement' => 'required|in:carte,virement,especes,cheque',
            'reference_transaction' => 'nullable|string|max:255',
        ];
    }

    public function messages(): array
    {
        return [
            'inscription_id.required' => 'L\'inscription est obligatoire.',
            'inscription_id.exists' => 'Cette inscription n\'existe pas.',
            'montant.required' => 'Le montant est obligatoire.',
            'montant.min' => 'Le montant ne peut pas être négatif.',
            'methode_paiement.required' => 'La méthode de paiement est obligatoire.',
            'methode_paiement.in' => 'La méthode de paiement doit être carte, virement, espèces ou chèque.',
        ];
    }
}
