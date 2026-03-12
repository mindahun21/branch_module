<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NotificationChannel extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'description', 'is_active'];

    public function templates()
    {
        return $this->hasMany(NotificationTemplate::class, 'channel_id');
    }

    public function logs()
    {
        return $this->hasMany(NotificationLog::class, 'channel_id');
    }
}
