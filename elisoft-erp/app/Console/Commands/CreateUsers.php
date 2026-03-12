<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class CreateUsers extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:create-users';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Populating database with users and branches...');

        // 1. Create additional branches
        $branches = [
            [
                'official_name' => 'Bole Regional Office',
                'branch_code'   => 'BR-BOLE-002',
                'city'          => 'Addis Ababa',
                'sub_city'      => 'Bole',
                'woreda'        => '05',
                'contact_phone' => '+251922334455',
                'is_active'     => true,
            ],
            [
                'official_name' => 'Adama Branch',
                'branch_code'   => 'BR-ADAMA-001',
                'city'          => 'Adama',
                'sub_city'      => 'Main',
                'woreda'        => '01',
                'contact_phone' => '+251933445566',
                'is_active'     => true,
            ],
            [
                'official_name' => 'Hawassa Branch',
                'branch_code'   => 'BR-HAW-001',
                'city'          => 'Hawassa',
                'sub_city'      => 'Piassa',
                'woreda'        => '02',
                'contact_phone' => '+251944556677',
                'is_active'     => true,
            ],
        ];

        $createdBranches = [];
        foreach ($branches as $branchData) {
            $createdBranches[] = \App\Models\Branch::create($branchData);
        }

        // 2. Define roles and count
        $roles = [
            'company_manager' => 2,
            'system_admin' => 2,
            'legal_officer' => 3,
            'fleet_manager' => 3,
            'financial_officer' => 4,
            'mechanic' => 5,
            'branch_manager' => 5,
            'staff' => 15,
        ];

        $faker = \Illuminate\Foundation\Testing\WithFaker::class; // Use faker if available or just manual
        $count = 0;

        foreach ($roles as $roleName => $num) {
            for ($i = 1; $i <= $num; $i++) {
                $email = strtolower(str_replace('_', '.', $roleName)) . $i . '@elisoft.com';
                
                // Skip if exists
                if (\App\Models\User::where('email', $email)->exists()) {
                    continue;
                }

                $branch = null;
                // Assign branches to branch-specific roles
                if (in_array($roleName, ['branch_manager', 'staff'])) {
                    $branch = $createdBranches[array_rand($createdBranches)];
                }

                $user = \App\Models\User::create([
                    'full_name' => ucwords(str_replace('_', ' ', $roleName)) . " User $i",
                    'email'     => $email,
                    'password'  => \Illuminate\Support\Facades\Hash::make('password'),
                    'branch_id' => $branch ? $branch->id : null,
                    'is_active' => true,
                ]);

                $user->assignRole($roleName);
                $count++;
            }
        }

        $this->info("Successfully created $count new users across " . count($createdBranches) . " new branches.");
    }
}
