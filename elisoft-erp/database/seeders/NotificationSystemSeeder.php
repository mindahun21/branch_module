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
                'body' => "<div style='background-color: #f8fafc; padding: 30px; border-radius: 8px; font-family: sans-serif;'>\n<h2 style='color: #0f172a; margin-top: 0;'>New Branch Assignment</h2>\n<p style='color: #334155; font-size: 15px; line-height: 1.6;'>Congratulations <b>{{full_name}}</b>,<br><br>You have officially been assigned as the Branch Manager for <b>{{branch_name}}</b>! The ERP system has updated your profile permissions.</p>\n<div style='margin-top: 30px;'><a href='{{invitation_link}}' style='display: inline-block; padding: 12px 24px; background-color: #059669; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;'>Open Branch Dashboard</a></div>\n</div>",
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
                'body' => "Congratulations, you have been assigned as the Manager for <b>{{branch_name}}</b>! You now have full access to its operations dashboard.",
                'is_active' => true,
            ]
        );
    }
}
