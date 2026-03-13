<?php

namespace App\Notifications;

class AgreementNotification extends BaseHybridNotification
{
    // Minimal concrete implementation for agreement notifications.
    public function __construct(string $typeName, array $data = [], array $forcedChannels = [])
    {
        parent::__construct($typeName, $data, $forcedChannels);
    }
}
