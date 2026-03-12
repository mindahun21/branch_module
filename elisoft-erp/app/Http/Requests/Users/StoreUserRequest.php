<?php

namespace App\Http\Requests\Users;

use Illuminate\Foundation\Http\FormRequest;

class StoreUserRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('create', \App\Models\User::class);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'full_name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'branch_id' => [
                'nullable',
                'exists:branches,id',
                // Requirement for branch roles
                function ($attribute, $value, $fail) {
                    $branchRoles = ['branch_manager', 'staff', 'mechanic', 'fleet_manager'];
                    if (in_array($this->role, $branchRoles) && empty($value)) {
                        $fail('The branch field is required for the selected role.');
                    }
                },
            ],
            'role' => [
                'required',
                'exists:roles,name',
                // Business logic: single HQ manager and single branch manager
                function ($attribute, $value, $fail) {
                    if ($value === 'company_manager') {
                        $exists = \App\Models\User::role('company_manager')->exists();
                        if ($exists) {
                            $fail('An HQ General Manager already exists. Only one is allowed.');
                        }
                    }

                    if ($value === 'branch_manager' && $this->branch_id) {
                        $exists = \App\Models\User::where('branch_id', $this->branch_id)
                            ->role('branch_manager')
                            ->exists();
                        if ($exists) {
                            $fail('This branch already has a Branch Manager assigned.');
                        }
                    }
                }
            ],
            'phone_number' => 'nullable|string|max:20',
        ];
    }
}
