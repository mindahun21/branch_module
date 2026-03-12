<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBranchRequestRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Only system_admin or company_manager should be allowed to request new branches
        return $this->user()->isSystemAdmin() || $this->user()->isCompanyManager();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'proposed_name' => 'required|string|max:255',
            'geographic_location' => 'required|string',
            'proposed_budget' => 'required|numeric|min:0',
            'justification' => 'required|string',
        ];
    }
}
