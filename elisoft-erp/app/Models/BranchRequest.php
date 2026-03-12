<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class BranchRequest extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'requester_id',
        'proposed_name',
        'geographic_location',
        'proposed_budget',
        'justification',
        'status',
    ];

    /**
     * The user who submitted the branch expansion request (usually System Admin).
     */
    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    /**
     * The branch created as a result of this request (if approved).
     */
    public function branch(): HasOne
    {
        return $this->hasOne(Branch::class, 'request_id');
    }
}
