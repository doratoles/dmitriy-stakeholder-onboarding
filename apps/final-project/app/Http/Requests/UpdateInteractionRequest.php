<?php

namespace App\Http\Requests;

use App\Models\Interaction;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateInteractionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'type' => ['required', 'string', Rule::in(Interaction::TYPES)],
            'occurred_at' => ['required', 'date'],
            'summary' => ['required', 'string', 'min:5', 'max:5000'],
        ];
    }
}
