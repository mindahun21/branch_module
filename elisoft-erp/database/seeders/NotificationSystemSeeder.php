<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class NotificationSystemSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Channels
        $email = \App\Models\NotificationChannel::updateOrCreate(
            ['name' => 'email'],
            ['description' => 'Email delivery via SMTP', 'is_active' => true]
        );

        $inApp = \App\Models\NotificationChannel::updateOrCreate(
            ['name' => 'in_app'],
            ['description' => 'Dashboard notifications', 'is_active' => true]
        );

        // Types
        $welcome = \App\Models\NotificationType::updateOrCreate(
            ['name' => 'user_welcome'],
            ['description' => 'Sent to new employees upon account creation', 'is_active' => true]
        );

        // Default Welcome Template for Email
        \App\Models\NotificationTemplate::updateOrCreate(
            [
                'type_id' => $welcome->id,
                'channel_id' => $email->id,
                'branch_id' => null, // Global default
            ],
            [
                'subject' => 'Welcome to Elisoft ERP, {{full_name}}!',
                'body' => "<p>Your account for the <b>{{branch_name}}</b> branch is officially ready.</p>\n<div style='margin: 25px 0;'><a href='{{invitation_link}}' style='display: inline-block; padding: 12px 25px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold;'>Set Up Your Account</a></div>\n<p style='font-size: 13px; color: #64748b; margin-top: 20px;'>If you're having trouble with the button, copy and paste this URL into your browser:</p>\n<div style='background: #f1f5f9; padding: 10px; border-radius: 4px; font-family: monospace; font-size: 11px; color: #2563eb; word-break: break-all;'>{{invitation_link}}</div>",
                'is_active' => true,
            ]
        );

        // Default Welcome Template for In-App
        \App\Models\NotificationTemplate::updateOrCreate(
            [
                'type_id' => $welcome->id,
                'channel_id' => $inApp->id,
                'branch_id' => null,
            ],
            [
                'body' => "Welcome to Elisoft ERP! You have been assigned to the {{branch_name}} branch. Complete your setup here: {{invitation_link}}",
                'is_active' => true,
            ]
        );

        // Branch Request Notification Type
        $branchRequestAlert = \App\Models\NotificationType::updateOrCreate(
            ['name' => 'branch_request_alert'],
            ['description' => 'Alert sent to Management when a new branch request is proposed.', 'is_active' => true]
        );

        // Branch Request Template for Email
        \App\Models\NotificationTemplate::updateOrCreate(
            [
                'type_id' => $branchRequestAlert->id,
                'channel_id' => $email->id,
                'branch_id' => null,
            ],
            [
                'subject' => 'New Branch Proposal: {{branch_name}}',
                'body' => "<div style='background-color: #f8fafc; padding: 30px; border-radius: 8px; font-family: sans-serif;'>\n<h2 style='color: #0f172a; margin-top: 0;'>New Branch Expansion Proposal</h2>\n<p style='color: #334155; font-size: 15px; line-height: 1.6;'>Hello <b>{{full_name}}</b>,<br><br>A new proposal for branch expansion has just been submitted and requires your management review.</p>\n<div style='background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 20px; margin: 20px 0;'>\n<table style='width: 100%; text-align: left; border-collapse: collapse;'>\n<tr><td style='padding: 8px 0; color: #64748b; font-size: 13px; font-weight: bold; width: 40%; text-transform: uppercase;'>Proposed Name</td><td style='padding: 8px 0; color: #0f172a; font-weight: bold;'>{{branch_name}}</td></tr>\n<tr><td style='padding: 8px 0; color: #64748b; font-size: 13px; font-weight: bold; text-transform: uppercase;'>Requested Budget</td><td style='padding: 8px 0; color: #059669; font-weight: bold;'>ETB {{budget}}</td></tr>\n</table>\n</div>\n<div style='margin-top: 30px;'><a href='{{invitation_link}}' style='display: inline-block; padding: 12px 24px; background-color: #2d6a7f; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;'>Review Proposal</a></div>\n</div>",
                'is_active' => true,
            ]
        );

        // Branch Request Template for In-App Dashboard
        \App\Models\NotificationTemplate::updateOrCreate(
            [
                'type_id' => $branchRequestAlert->id,
                'channel_id' => $inApp->id,
                'branch_id' => null,
            ],
            [
                'body' => "A new branch proposal for <b>{{branch_name}}</b> with a budget of ETB {{budget}} has been submitted for your review. <br /> <a href='{{invitation_link}}' class='text-[#2d6a7f] font-bold underline'>View Request</a>",
                'is_active' => true,
            ]
        );

        // Branch Manager Assignment Type
        $branchAssignmentAlert = \App\Models\NotificationType::updateOrCreate(
            ['name' => 'branch_assigned_alert'],
            ['description' => 'Alert sent to a Branch Manager upon their assignment to a new branch.', 'is_active' => true]
        );

        // Assignment Template for Email
        \App\Models\NotificationTemplate::updateOrCreate(
            [
                'type_id' => $branchAssignmentAlert->id,
                'channel_id' => $email->id,
                'branch_id' => null,
            ],
            [
                'subject' => 'You Have Been Assigned a New Branch: {{branch_name}}',
                'body' => "<div style='background-color: #f8fafc; padding: 30px; border-radius: 8px; font-family: sans-serif;'>\n<h2 style='color: #0f172a; margin-top: 0;'>New Branch Assignment</h2>\n<p style='color: #334155; font-size: 15px; line-height: 1.6;'>Congratulations <b>{{full_name}}</b>,<br><br>You have officially been assigned as the Branch Manager for <b>{{branch_name}}</b>! Your next step is to prepare the office rent agreement for this branch.</p>\n<div style='margin-top: 30px;'><a href='{{invitation_link}}' style='display: inline-block; padding: 12px 24px; background-color: #059669; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;'>Prepare Agreement</a></div>\n</div>",
                'is_active' => true,
            ]
        );

        // Assignment Template for In-App Dashboard
        \App\Models\NotificationTemplate::updateOrCreate(
            [
                'type_id' => $branchAssignmentAlert->id,
                'channel_id' => $inApp->id,
                'branch_id' => null,
            ],
            [
                'body' => "Congratulations, you have been assigned as the Manager for <b>{{branch_name}}</b>!\nYou have to prepare the agreement for the branch office rent.\n<a href='{{invitation_link}}'>Prepare Agreement</a>",
                'is_active' => true,
            ]
        );

        // ---- AGREEMENTS LIFECYCLE NOTIFICATIONS ----

        // 1. Agreement Review Alert
        $agreementReviewAlert = \App\Models\NotificationType::updateOrCreate(
            ['name' => 'agreement_review_alert'],
            ['description' => 'Sent to Legal/Admin when an agreement needs approval.', 'is_active' => true]
        );

        \App\Models\NotificationTemplate::updateOrCreate(
            ['type_id' => $agreementReviewAlert->id, 'channel_id' => $inApp->id, 'branch_id' => null],
            [
                'body' => "A new Office Rent Agreement for branch <b>{{branch_name}}</b> has been submitted by {{full_name}} and requires your legal review.\n<a href='{{invitation_link}}'>Review Agreement</a>",
                'is_active' => true,
            ]
        );

        // 2. Agreement Approved Alert
        $agreementApprovedAlert = \App\Models\NotificationType::updateOrCreate(
            ['name' => 'agreement_approved_alert'],
            ['description' => 'Global alert when an agreement is approved.', 'is_active' => true]
        );

        \App\Models\NotificationTemplate::updateOrCreate(
            ['type_id' => $agreementApprovedAlert->id, 'channel_id' => $inApp->id, 'branch_id' => null],
            [
                'body' => "The Rent Agreement <b>{{agreement_code}}</b> for branch {{branch_name}} has been officially Approved and Activated.\n<a href='{{invitation_link}}'>View Agreement</a>",
                'is_active' => true,
            ]
        );

        // 3. Agreement Expiry Alert
        $agreementExpiryAlert = \App\Models\NotificationType::updateOrCreate(
            ['name' => 'agreement_expiry_alert'],
            ['description' => 'System alert for upcoming agreement expiry.', 'is_active' => true]
        );

        \App\Models\NotificationTemplate::updateOrCreate(
            ['type_id' => $agreementExpiryAlert->id, 'channel_id' => $inApp->id, 'branch_id' => null],
            [
                'body' => "Warning: The Rent Agreement <b>{{agreement_code}}</b> for branch <b>{{branch_name}}</b> expires in {{days}} days.\nPlease review for renewal.\n<a href='{{invitation_link}}'>View Contract</a>",
                'is_active' => true,
            ]
        );

        // 4. Agreement Renewal Alert
        $agreementRenewalAlert = \App\Models\NotificationType::updateOrCreate(
            ['name' => 'agreement_renewal_alert'],
            ['description' => 'Alert sent to Management/Legal when a renewal is requested.', 'is_active' => true]
        );

        \App\Models\NotificationTemplate::updateOrCreate(
            ['type_id' => $agreementRenewalAlert->id, 'channel_id' => $inApp->id, 'branch_id' => null],
            [
                'body' => "Managers for <b>{{branch_name}}</b> has submitted a renewal request for agreement <b>{{agreement_code}}</b>. Please review.\n<a href='{{invitation_link}}'>Review Renewal</a>",
                'is_active' => true,
            ]
        );

        // 5. Agreement Status Alert (Approved/Rejected)
        $agreementStatusAlert = \App\Models\NotificationType::updateOrCreate(
            ['name' => 'branch_agrement_status_alert'],
            ['description' => 'Alert sent when an office rent agreement is approved or rejected.', 'is_active' => true]
        );

        \App\Models\NotificationTemplate::updateOrCreate(
            [
                'type_id' => $agreementStatusAlert->id,
                'channel_id' => $inApp->id,
                'branch_id' => null,
            ],
            [
                'subject' => 'Agreement Status Update',
                'body' => "The Rent Agreement <b>{{agreement_code}}</b> for branch <b>{{branch_name}}</b> has been <b>{{status}}</b> by the Legal Department. <br /> <a href='{{invitation_link}}' class='text-[#2d6a7f] font-bold underline'>View Agreement</a>",
                'is_active' => true,
            ]
        );

        // 6. Agreement Renewal Status Alert (Approved/Rejected)
        $renewalStatusAlert = \App\Models\NotificationType::updateOrCreate(
            ['name' => 'agreement_renewal_status_alert'],
            ['description' => 'Alert sent when an agreement renewal request is approved or rejected.', 'is_active' => true]
        );

        \App\Models\NotificationTemplate::updateOrCreate(
            [
                'type_id' => $renewalStatusAlert->id,
                'channel_id' => $inApp->id,
                'branch_id' => null,
            ],
            [
                'subject' => 'Renewal Status Update',
                'body' => "The Renewal Request for Agreement <b>{{agreement_code}}</b> (Branch: <b>{{branch_name}}</b>) has been <b>{{status}}</b>. <br /> <a href='{{invitation_link}}' class='text-[#2d6a7f] font-bold underline'>View Details</a>",
                'is_active' => true,
            ]
        );
    }
}
