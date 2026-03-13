<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AgreementRenewal extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'original_agreement_id',
        'renewal_agreement_id',
        'renewal_type',
        'rent_change_percentage',
        'status',
        'approved_by_id',
        'notes',
        'renewal_date',
    ];

    protected $casts = [
        'renewal_date' => 'date',
    ];

    public function originalAgreement(): BelongsTo
    {
        return $this->belongsTo(OfficeRentAgreement::class, 'original_agreement_id');
    }

    public function renewalAgreement(): BelongsTo
    {
        return $this->belongsTo(OfficeRentAgreement::class, 'renewal_agreement_id');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by_id');
    }
}
