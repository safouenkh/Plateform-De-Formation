<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class InscriptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'formation_id' => 'required|exists:formations,id',
            'horaire_id' => 'nullable|exists:horaires,id',
            'commentaire' => 'nullable|string|max:1000',
        ];
    }

    public function messages(): array
    {
        return [
            'formation_id.required' => 'La formation est obligatoire.',
            'formation_id.exists' => 'Cette formation n\'existe pas.',
            'horaire_id.exists' => 'Cet horaire n\'existe pas.',
        ];
    }
}
