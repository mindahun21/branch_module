<?php

namespace App\Notifications;

use App\Models\NotificationChannel;
use App\Models\NotificationLog;
use App\Models\NotificationType;
use App\Services\TemplateService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\HtmlString;

abstract class BaseHybridNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected $typeName;
    protected $data;
    protected $forcedChannels;
    protected $templateService;

    // Map internal DB names to Laravel notification drivers
    protected $channelMap = [
        'email' => 'mail',
        'in_app' => 'database',
        'sms' => 'sms',
    ];

    public function __construct(string $typeName, array $data = [], array $forcedChannels = [])
    {
        $this->typeName = $typeName;
        $this->data = $data;
        $this->forcedChannels = $forcedChannels;
        $this->templateService = app(TemplateService::class);
    }

    /**
     * Determine which channels to use.
     */
    public function via(object $notifiable): array
    {
        // Option A: Forced specific channels from code (Manual Override)
        if (!empty($this->forcedChannels)) {
            $laravelChannels = [];
            foreach ($this->forcedChannels as $chan) {
                if (isset($this->channelMap[$chan])) {
                    $laravelChannels[] = $this->channelMap[$chan];
                }
            }
            return $laravelChannels;
        }

        // Option B: Dynamic discovery based on active DB templates (Automatic)
        $branchId = $notifiable->branch_id ?? null;
        
        $availableChannels = NotificationChannel::where('is_active', true)
            ->whereHas('templates', function($q) use ($branchId) {
                $q->whereHas('type', fn($t) => $t->where('name', $this->typeName))
                  ->where('is_active', true)
                  ->where(function($b) use ($branchId) {
                      $b->where('branch_id', $branchId)->orWhereNull('branch_id');
                  });
            })
            ->pluck('name')
            ->toArray();

        $laravelChannels = [];
        foreach ($availableChannels as $chan) {
            if (isset($this->channelMap[$chan])) {
                $laravelChannels[] = $this->channelMap[$chan];
            }
        }

        return $laravelChannels;
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $template = $this->getTemplateForChannel('email', $notifiable);
        
        if (!$template) {
            $this->logFailure($notifiable, 'email', 'No active template found.');
            return (new MailMessage)->subject('Notification Error')->line('Template missing.');
        }

        $subject = $this->templateService->render($template->subject ?? 'ERP Notification', $this->data);
        $body = $this->templateService->render($template->body, $this->data);

        $this->logSuccess($notifiable, 'email', $template->id);

        return (new MailMessage)
            ->subject($subject)
            ->markdown('mail.hybrid', [
                'body' => $body,
                'full_name' => $this->data['full_name'] ?? 'Team Member',
            ]);
    }

    /**
     * Get the array representation of the notification (for In-App/Database).
     */
    public function toDatabase(object $notifiable): array
    {
        $template = $this->getTemplateForChannel('in_app', $notifiable);

        if (!$template) {
            $this->logFailure($notifiable, 'in_app', 'No active template found.');
            return ['message' => 'Template missing'];
        }

        $body = $this->templateService->render($template->body, $this->data);
        
        $this->logSuccess($notifiable, 'in_app', $template->id);

        return [
            'type' => $this->typeName,
            'message' => $body,
            'data' => $this->data,
        ];
    }

    protected function getTemplateForChannel(string $channelName, $notifiable)
    {
        return $this->templateService->getTemplate(
            $this->typeName, 
            $channelName, 
            $notifiable->branch_id ?? null
        );
    }

    protected function logSuccess($notifiable, string $channelName, int $templateId)
    {
        $channel = NotificationChannel::where('name', $channelName)->first();
        $type = NotificationType::where('name', $this->typeName)->first();

        NotificationLog::create([
            'user_id' => $notifiable->id,
            'type_id' => $type->id,
            'channel_id' => $channel->id,
            'template_id' => $templateId,
            'status' => 'sent',
            'sent_at' => now(),
            'branch_id' => $notifiable->branch_id ?? null,
        ]);
    }

    protected function logFailure($notifiable, string $channelName, string $error)
    {
        $channel = NotificationChannel::where('name', $channelName)->first();
        $type = NotificationType::where('name', $this->typeName)->first();

        NotificationLog::create([
            'user_id' => $notifiable->id,
            'type_id' => $type->id,
            'channel_id' => $channel?->id,
            'template_id' => null, // Template might be missing
            'status' => 'failed',
            'error_message' => $error,
            'branch_id' => $notifiable->branch_id ?? null,
        ]);
    }
}
