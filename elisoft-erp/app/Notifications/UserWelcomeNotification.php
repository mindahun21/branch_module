<?php

namespace App\Notifications;

use App\Models\User;

class UserWelcomeNotification extends BaseHybridNotification
{
    /**
     * Create a new notification instance.
     */
    public function __construct(User $user, string $invitationLink = '', array $forcedChannels = [])
    {
        // Prepare dynamic data for placeholders
        $data = [
            'full_name' => $user->full_name,
            'email' => $user->email,
            'branch_name' => $user->branch ? $user->branch->official_name : 'HQ',
            'invitation_link' => $invitationLink,
        ];

        parent::__construct('user_welcome', $data, $forcedChannels);
    }
}
