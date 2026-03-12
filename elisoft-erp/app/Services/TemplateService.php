<?php

namespace App\Services;

use App\Models\NotificationTemplate;
use Illuminate\Support\Str;

class TemplateService
{
    /**
     * Get the appropriate template for a notification event and channel.
     * Supports branch-level overrides.
     */
    public function getTemplate(string $typeName, string $channelName, ?string $branchId = null): ?NotificationTemplate
    {
        return NotificationTemplate::query()
            ->whereHas('type', fn($q) => $q->where('name', $typeName)->where('is_active', true))
            ->whereHas('channel', fn($q) => $q->where('name', $channelName)->where('is_active', true))
            ->where('is_active', true)
            ->where(function($query) use ($branchId) {
                if ($branchId) {
                    // Try to find a branch-specific template first
                    $query->where('branch_id', $branchId)
                          ->orWhereNull('branch_id');
                } else {
                    $query->whereNull('branch_id');
                }
            })
            // If both branch-specific and global exist, get the branch one first
            ->orderByRaw('branch_id IS NULL ASC') 
            ->first();
    }

    /**
     * Replace placeholders in a string with actual data.
     * placeholders are defined as {{variable_name}}
     */
    public function render(string $content, array $data): string
    {
        foreach ($data as $key => $value) {
            $content = str_replace('{{' . $key . '}}', $value, $content);
        }
        return $content;
    }
}
