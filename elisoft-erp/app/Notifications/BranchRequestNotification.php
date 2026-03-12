<?php

namespace App\Notifications;

class BranchRequestNotification extends BaseHybridNotification
{
    // Minimal concrete implementation. 
    // All the heavy lifting for DB logging, template resolution, and channel logic 
    // is inherited from BaseHybridNotification.
    
    public function __construct(string $typeName, array $data = [], array $forcedChannels = [])
    {
        parent::__construct($typeName, $data, $forcedChannels);
    }
}
