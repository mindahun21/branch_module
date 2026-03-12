<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class OfficeRentAgreement extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'branch_id',
        'landlord_id',
        'agreement_id_code',
        'monthly_rent',
        'payment_cycle',
        'start_date',
        'end_date',
        'auth_status',
        'legal_auth_by',
        'scanned_copy_path',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
    ];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function landlord(): BelongsTo
    {
        return $this->belongsTo(Landlord::class);
    }

    public function legalAuthorizer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'legal_auth_by');
    }

    /**
     * If this agreement was renewed, this leads to the renewal record.
     */
    public function renewalRecord(): HasOne
    {
        return $this->hasOne(AgreementRenewal::class, 'original_agreement_id');
    }

    /**
     * If this agreement IS the result of a renewal.
     */
    public function previousAgreementRecord(): HasOne
    {
        return $this->hasOne(AgreementRenewal::class, 'renewal_agreement_id');
    }
}
