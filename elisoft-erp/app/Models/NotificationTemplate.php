<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NotificationTemplate extends Model
{
    use HasFactory;

    protected $fillable = [
        'type_id', 
        'channel_id', 
        'subject', 
        'body', 
        'is_active', 
        'branch_id'
    ];

    public function type()
    {
        return $this->belongsTo(NotificationType::class, 'type_id');
    }

    public function channel()
    {
        return $this->belongsTo(NotificationChannel::class, 'channel_id');
    }

    public function branch()
    {
        return $this->belongsTo(Branch::class, 'branch_id');
    }
}
