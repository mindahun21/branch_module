<?php

namespace App\Notifications;

class BranchAssignmentNotification extends BaseHybridNotification
{
    public function __construct(string $typeName, array $data = [], array $forcedChannels = [])
    {
        parent::__construct($typeName, $data, $forcedChannels);
    }
}
