<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOrganizationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'domain' => [
                'nullable',
                'string',
                'max:150',
                Rule::unique('organizations', 'domain')->ignore($this->route('organization')),
            ],
        ];
    }
}
