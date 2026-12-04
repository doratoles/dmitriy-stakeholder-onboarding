<?php

namespace App\Http\Requests;

use App\Models\Interaction;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInteractionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'stakeholder_id' => ['required', 'exists:stakeholders,id'],
            'type' => ['required', 'string', Rule::in(Interaction::TYPES)],
            'occurred_at' => ['required', 'date'],
            'summary' => ['required', 'string', 'min:5', 'max:5000'],
        ];
    }

    public function messages(): array
    {
        return [
            'type.required' => 'Оберіть тип взаємодії.',
            'occurred_at.required' => 'Вкажіть дату та час події.',
            'summary.required' => 'Короткий зміст (summary) обов\'язковий для заповнення.',
        ];
    }
}
