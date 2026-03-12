<?php

namespace App\Http\Requests\Users;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('user'));
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $userId = $this->route('user')->id;

        return [
            'branch_id' => [
                'nullable',
                'exists:branches,id',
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
                function ($attribute, $value, $fail) use ($userId) {
                    if ($value === 'company_manager') {
                        $exists = \App\Models\User::role('company_manager')
                            ->where('id', '!=', $userId)
                            ->exists();
                        if ($exists) {
                            $fail('An HQ General Manager already exists. Only one is allowed.');
                        }
                    }

                    if ($value === 'branch_manager' && $this->branch_id) {
                        $exists = \App\Models\User::where('branch_id', $this->branch_id)
                            ->role('branch_manager')
                            ->where('id', '!=', $userId)
                            ->exists();
                        if ($exists) {
                            $fail('This branch already has a Branch Manager assigned.');
                        }
                    }
                }
            ],
            'is_active' => 'required|boolean',
        ];
    }
}
