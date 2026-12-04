<?php

namespace App\Http\Requests;

use App\Models\Stakeholder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStakeholderRequest extends FormRequest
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
            'email' => ['required', 'email', 'max:255', 'unique:stakeholders,email'],
            'role' => ['required', 'string', Rule::in(Stakeholder::ROLES)],
            'influence' => ['required', 'integer', 'min:1', 'max:5'],
            'active' => ['boolean'],
            'notes' => ['nullable', 'string', 'max:3000'],
        ];
    }

    public function messages(): array
    {
        return [
            'organization_id.required' => 'Оберіть організацію.',
            'name.required' => 'Ім\'я стейкхолдера обов\'язкове.',
            'email.required' => 'Email є обов\'язковим полем.',
            'email.unique' => 'Стейкхолдер з таким email вже існує.',
            'role.required' => 'Оберіть роль зі списку.',
            'influence.required' => 'Вкажіть рівень впливу.',
        ];
    }
}
