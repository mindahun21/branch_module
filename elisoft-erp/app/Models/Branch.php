<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Branch extends Model
{
    use HasFactory, HasUuids;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'request_id',
        'official_name',
        'branch_code',
        'city',
        'sub_city',
        'woreda',
        'contact_phone',
        'is_active',
    ];

    /**
     * The attributes that should be cast.
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    // ─────────────────────────────────────────────────
    // Relationships
    // ─────────────────────────────────────────────────

    /**
     * All users assigned to this branch.
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    /**
     * The manager assigned to this branch.
     */
    public function branchManager(): HasOne
    {
        return $this->hasOne(User::class)->role('branch_manager');
    }

    /**
     * The original request that initiated this branch.
     */
    public function request(): BelongsTo
    {
        return $this->belongsTo(BranchRequest::class, 'request_id');
    }

    /**
     * All rent agreements for this branch office.
     */
    public function rentAgreements(): HasMany
    {
        return $this->hasMany(OfficeRentAgreement::class);
    }

    /**
     * The currently active rent agreement.
     */
    public function activeAgreement(): HasOne
    {
        return $this->hasOne(OfficeRentAgreement::class)->where('auth_status', 'active');
    }

    // ─────────────────────────────────────────────────
    // Scopes
    // ─────────────────────────────────────────────────

    /**
     * Scope: return only active branches.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
