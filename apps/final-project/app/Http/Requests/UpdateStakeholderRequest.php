<?php

namespace App\Http\Requests;

use App\Models\Stakeholder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStakeholderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'organization_id' => ['required', 'exists:organizations,id'],
            'name' => ['required', 'string', 'max:100'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('stakeholders', 'email')->ignore($this->route('stakeholder')),
            ],
            'role' => ['required', 'string', Rule::in(Stakeholder::ROLES)],
            'influence' => ['required', 'integer', 'min:1', 'max:5'],
            'active' => ['boolean'],
            'notes' => ['nullable', 'string', 'max:3000'],
        ];
    }
}
