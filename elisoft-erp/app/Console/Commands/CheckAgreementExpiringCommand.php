<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class CheckAgreementExpiringCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'agreements:check-expiring';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Check for office rent agreements that are expiring soon and send notification alerts.';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $today = now()->startOfDay();
        $targetDays = [30, 60, 90];

        // Ensure notification type exists
        $expiryType = \App\Models\NotificationType::where('name', 'agreement_expiry_alert')->first();
        if (!$expiryType) {
            $this->error('Notification type agreement_expiry_alert not found. Please seed the DB.');
            return;
        }

        $adminUsers = \App\Models\User::role(['system_admin', 'company_manager', 'legal_officer'])->get();

        foreach ($targetDays as $days) {
            $targetDate = $today->copy()->addDays($days);

            $expiringAgreements = \App\Models\OfficeRentAgreement::with('branch.branchManager')
                ->where('auth_status', 'active')
                ->whereDate('end_date', $targetDate)
                ->whereDoesntHave('renewalRecord', function ($query) {
                    $query->whereIn('status', ['pending', 'approved']);
                })
                ->get();

            foreach ($expiringAgreements as $agreement) {
                $payload = [
                    'agreement_code' => $agreement->agreement_id_code,
                    'branch_name' => $agreement->branch->official_name ?? 'Unknown',
                    'days' => (string)$days,
                    'invitation_link' => route('agreements.show', $agreement->id),
                ];

                // Notify Admins
                foreach ($adminUsers as $admin) {
                    $admin->notify(new \App\Notifications\AgreementNotification('agreement_expiry_alert', $payload));
                }

                // Notify Branch Manager Native
                if ($agreement->branch && $agreement->branch->branchManager) {
                    $agreement->branch->branchManager->notify(new \App\Notifications\AgreementNotification('agreement_expiry_alert', $payload));
                }

                $this->info("Generated expiry alert for Agreement {$agreement->agreement_id_code} ($days days remaining)");
            }
        }

        $this->info('Expiry check completed.');
    }
}
