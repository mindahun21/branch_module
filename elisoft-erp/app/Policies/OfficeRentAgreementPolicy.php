<?php

namespace App\Policies;

use App\Models\OfficeRentAgreement;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class OfficeRentAgreementPolicy
{
    /**
     * Global Roles that have at least view access.
     */
    protected array $globalRoles = ['system_admin', 'company_manager', 'legal_officer', 'fleet_manager', 'financial_officer'];

    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(array_merge($this->globalRoles, ['branch_manager']));
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, OfficeRentAgreement $officeRentAgreement): bool
    {
        if ($user->hasAnyRole($this->globalRoles)) {
            return true;
        }

        if ($user->hasRole('branch_manager')) {
            return $user->branch_id === $officeRentAgreement->branch_id;
        }

        return false;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->hasRole('branch_manager') && $user->branch_id !== null;
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, OfficeRentAgreement $officeRentAgreement): bool
    {
        // Only allow edits if it's pending.
        if ($officeRentAgreement->auth_status !== 'pending_legal') {
            return false;
        }

        // Branch manager can edit their own branch's pending agreements
        if ($user->hasRole('branch_manager')) {
            return $user->branch_id === $officeRentAgreement->branch_id;
        }

        // Global roles like sys admin could potentially fix typos
        return $user->hasAnyRole(['system_admin', 'legal_officer']);
    }

    /**
     * Determine whether the user can authorize/approve the model.
     */
    public function authorizeAgreement(User $user, OfficeRentAgreement $officeRentAgreement): bool
    {
        return $user->hasAnyRole(['legal_officer', 'company_manager']);
    }

    /**
     * Determine whether the user can renew the model.
     */
    public function renew(User $user, OfficeRentAgreement $officeRentAgreement): bool
    {
        // 1. Status Check: Only active or expired agreements can be renewed
        if (!in_array($officeRentAgreement->auth_status, ['active', 'expired'])) {
            return false;
        }

        // 2. Role Check: Branch Manager (of the branch), Company Manager, or System Admin
        $canInitiate = false;
        if ($user->hasRole('branch_manager')) {
            $canInitiate = $user->branch_id === $officeRentAgreement->branch_id;
        } else {
            $canInitiate = $user->hasAnyRole(['system_admin', 'company_manager']);
        }

        if (!$canInitiate) {
            return false;
        }

        // 3. Timing Check: Must be within 90 days of expiry (or already expired)
        $endDate = $officeRentAgreement->end_date;
        if (!$endDate) return false;

        $daysToExpiry = now()->diffInDays($endDate, false);
        
        // If daysToExpiry is negative, it's already expired.
        // If positive, it must be <= 90.
        return $daysToExpiry <= 90;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, OfficeRentAgreement $officeRentAgreement): bool
    {
        return $user->hasRole('system_admin');
    }
}
