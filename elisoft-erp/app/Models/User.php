<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;
use Illuminate\Database\Eloquent\Relations\HasMany;

class User extends Authenticatable
{
    use HasFactory, Notifiable, HasUuids, HasRoles, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'full_name',
        'email',
        'phone_number',
        'password',
        'branch_id',
        'is_active',
        'created_by_id',
        'last_login_at',
    ];

    /**
     * The attributes that should be hidden for serialization.
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at'     => 'datetime',
            'password'          => 'hashed',
            'is_active'         => 'boolean',
        ];
    }

    // ─────────────────────────────────────────────────
    // Relationships
    // ─────────────────────────────────────────────────

    /**
     * The branch this user belongs to.
     * NULL means the user is a Global (HQ) role.
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    /**
     * The admin/manager who created this account.
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_id');
    }

    /**
     * Branch expansion requests initiated by this user.
     */
    public function branchRequests(): HasMany
    {
        return $this->hasMany(BranchRequest::class, 'requester_id');
    }

    /**
     * Rent agreements authenticated by this user (Legal Officer role).
     */
    public function authenticatedAgreements(): HasMany
    {
        return $this->hasMany(OfficeRentAgreement::class, 'legal_auth_by');
    }

    /**
     * Rent agreement renewals approved by this user (Admin/Management role).
     */
    public function approvedRenewals(): HasMany
    {
        return $this->hasMany(AgreementRenewal::class, 'approved_by_id');
    }

    // ─────────────────────────────────────────────────
    // Helper Scopes
    // ─────────────────────────────────────────────────

    /**
     * Scope: returns only users belonging to a specific branch.
     */
    public function scopeForBranch($query, string $branchId)
    {
        return $query->where('branch_id', $branchId);
    }

    /**
     * Scope: returns only HQ/Global users (no branch assigned).
     */
    public function scopeGlobal($query)
    {
        return $query->whereNull('branch_id');
    }

    /**
     * Check if this user is a global (HQ) user.
     */
    public function isGlobal(): bool
    {
        return is_null($this->branch_id);
    }

    /**
     * Check if this user belongs to a specific branch.
     */
    public function isInBranch(string $branchId): bool
    {
        return $this->branch_id === $branchId;
    }

    // ─────────────────────────────────────────────────
    // Role Helper Methods (Syntactic Sugar)
    // ─────────────────────────────────────────────────

    /**
     * Returns true if the user is the Overall Company Manager.
     */
    public function isCompanyManager(): bool
    {
        return $this->hasRole('company_manager');
    }

    /**
     * Returns true if the user is the Technical System Admin.
     */
    public function isSystemAdmin(): bool
    {
        return $this->hasRole('system_admin');
    }

    /**
     * Returns true if the user is a Branch Manager.
     */
    public function isBranchManager(): bool
    {
        return $this->hasRole('branch_manager');
    }

    /**
     * Returns true if the user is a Fleet Manager.
     */
    public function isFleetManager(): bool
    {
        return $this->hasRole('fleet_manager');
    }

    /**
     * Returns true if the user is a Legal Officer.
     */
    public function isLegalOfficer(): bool
    {
        return $this->hasRole('legal_officer');
    }

    /**
     * Returns true if the user is a Financial Officer.
     */
    public function isFinance(): bool
    {
        return $this->hasRole('financial_officer');
    }

    /**
     * Returns true if the user is a Staff/Driver.
     */
    public function isStaff(): bool
    {
        return $this->hasRole('staff');
    }

    /**
     * Returns true if the user is a Mechanic.
     */
    public function isMechanic(): bool
    {
        return $this->hasRole('mechanic');
    }

    /**
     * Handy method to check if the user is "Scoped" (bound to a branch).
     */
    public function isScoped(): bool
    {
        return !is_null($this->branch_id);
    }
}
