<?php

namespace App\Console\Commands;

use App\Models\AgreementRenewal;
use App\Models\OfficeRentAgreement;
use App\Notifications\AgreementNotification;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

class ActivateScheduledAgreements extends Command
{
    protected $signature = 'agreements:activate-scheduled';
    protected $description = 'Activate scheduled (renewal) agreements whose predecessor has expired';

    public function handle(): void
    {
        $today = Carbon::today();

        // Find all renewal records whose status is still pending (not yet activated)
        // and whose new agreement is 'scheduled'
        $renewals = AgreementRenewal::where('status', 'pending')
            ->with(['originalAgreement', 'renewalAgreement'])
            ->get();

        $activated = 0;

        foreach ($renewals as $renewal) {
            $old = $renewal->originalAgreement;
            $new = $renewal->renewalAgreement;

            if (!$old || !$new) continue;

            // Only process if the new agreement is in 'scheduled' state
            if ($new->auth_status !== 'scheduled') continue;

            // Check if the old agreement's end_date has passed
            $endDate = Carbon::parse($old->end_date);
            if ($today->greaterThan($endDate)) {
                // Transition: old → renewed, new → active
                $old->update(['auth_status' => 'renewed']);
                $new->update(['auth_status' => 'active']);
                $renewal->update(['status' => 'approved']);

                // Notify relevant parties
                $branchName = $old->branch?->official_name ?? 'Unknown Branch';
                $recipients = User::role(['system_admin', 'company_manager', 'legal_officer'])->get();

                foreach ($recipients as $user) {
                    $user->notify(new AgreementNotification('agreement_renewal_status_alert', [
                        'branch_name'       => $branchName,
                        'agreement_code'    => $new->agreement_id_code,
                        'status'            => 'Activated (Scheduled renewal became active)',
                        'invitation_link'   => route('agreements.show', $new->id),
                    ]));
                }

                $this->info("Activated agreement {$new->agreement_id_code} for branch '{$branchName}'.");
                $activated++;
            }
        }

        $this->info("Done. {$activated} scheduled agreement(s) activated.");
    }
}
