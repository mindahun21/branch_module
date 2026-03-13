<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Auth\Access\Response;

class UserPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->isSystemAdmin() || $user->isCompanyManager() || $user->isBranchManager();
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, User $model): bool
    {
        if ($user->isSystemAdmin() || $user->isCompanyManager()) {
            return true;
        }

        if ($user->isBranchManager()) {
            return $user->branch_id === $model->branch_id;
        }

        return false;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->isSystemAdmin() || $user->isCompanyManager() || $user->isBranchManager();
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, User $model): bool
    {
        // One cannot edit themselves via User Management module (perhaps via Profile)
        // if ($user->id === $model->id) return false;

        if ($user->isSystemAdmin()) {
            return true;
        }

        if ($user->isCompanyManager()) {
            // Company manager can edit everyone except system admins
            return !$model->isSystemAdmin();
        }

        if ($user->isBranchManager()) {
            // Branch manager can only edit people in their branch and cannot edit other managers if they are higher
            return $user->branch_id === $model->branch_id && !$model->isSystemAdmin() && !$model->isCompanyManager();
        }

        return false;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, User $model): bool
    {
        // Don't allow deleting self here
        if ($user->id === $model->id) {
            return false;
        }

        if ($user->isSystemAdmin()) {
            return true;
        }

        if ($user->isCompanyManager()) {
            return !$model->isSystemAdmin() && !$model->isCompanyManager();
        }

        if ($user->isBranchManager()) {
            return $user->branch_id === $model->branch_id && !$model->isSystemAdmin() && !$model->isCompanyManager();
        }

        return false;
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, User $model): bool
    {
        // Same logic as delete: if you can delete them, you can restore them
        if ($user->isSystemAdmin()) {
            return true;
        }

        if ($user->isCompanyManager()) {
            return !$model->isSystemAdmin() && !$model->isCompanyManager();
        }

        if ($user->isBranchManager()) {
            return $user->branch_id === $model->branch_id && !$model->isSystemAdmin() && !$model->isCompanyManager();
        }

        return false;
    }

    /**
     * Determine whether the user can resend the welcome email.
     */
    public function resendWelcome(User $user, User $model): bool
    {
        return $user->isSystemAdmin() || $user->isCompanyManager();
    }
}
