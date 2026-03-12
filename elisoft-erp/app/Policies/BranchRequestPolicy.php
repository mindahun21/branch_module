<?php

namespace App\Policies;

use App\Models\BranchRequest;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class BranchRequestPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['system_admin', 'company_manager']);
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, BranchRequest $branchRequest): bool
    {
        return $user->hasAnyRole(['system_admin', 'company_manager']);
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->isSystemAdmin();
    }

    /**
     * Determine whether the user can update the model (approve/reject).
     */
    public function update(User $user, BranchRequest $branchRequest): bool
    {
        return $user->isCompanyManager();
    }

    public function approveOrReject(User $user, BranchRequest $branchRequest): bool
    {
        return $user->isCompanyManager();
    }
}
