<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Landlord extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'full_name',
        'tin_number',
        'account_number',
        'bank_name',
        'contact_phone',
    ];

    /**
     * All rent agreements associated with this landlord.
     */
    public function agreements(): HasMany
    {
        return $this->hasMany(OfficeRentAgreement::class);
    }
}
