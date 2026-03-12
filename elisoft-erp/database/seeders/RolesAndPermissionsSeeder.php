<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Hash;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // 1. Create Granular Permissions
        // User Management
        $pUserHq = Permission::create(['name' => 'create-user-hq']);
        $pUserBranch = Permission::create(['name' => 'create-user-branch']);

        // Real Estate / Agreements
        $pCreateAgreement = Permission::create(['name' => 'create-agreement']);
        $pAuthAgreement = Permission::create(['name' => 'authenticate-agreement']);
        $pRecordPayment = Permission::create(['name' => 'record-payment']);

        // Fleet / Vehicles
        $pRequestService = Permission::create(['name' => 'request-service']);
        $pApproveService = Permission::create(['name' => 'approve-service']);
        $pUpdateBolo = Permission::create(['name' => 'update-bolo']);
        $pExecuteRepair = Permission::create(['name' => 'execute-repair']);

        // Utilities
        $pLogBills = Permission::create(['name' => 'log-bills']);
        $pPayBills = Permission::create(['name' => 'pay-bills']);

        // 2. Create Roles and Assign Permissions

        // NEW: Company Manager (Overall Boss): Everything
        $bossRole = Role::create(['name' => 'company_manager']);
        $bossRole->givePermissionTo(Permission::all());

        // System Admin: Technical/User Management only
        $adminRole = Role::create(['name' => 'system_admin']);
        $adminRole->givePermissionTo([$pUserHq, $pUserBranch]);

        // Legal Officer: Authentication
        $legalRole = Role::create(['name' => 'legal_officer']);
        $legalRole->givePermissionTo([$pAuthAgreement]);

        // Fleet Manager: Maintenance & Compliance
        $fleetManagerRole = Role::create(['name' => 'fleet_manager']);
        $fleetManagerRole->givePermissionTo([$pApproveService, $pUpdateBolo]);

        // Financial Officer: Payments
        $financeRole = Role::create(['name' => 'financial_officer']);
        $financeRole->givePermissionTo([$pRecordPayment, $pPayBills]);

        // Mechanic: Execution
        $mechanicRole = Role::create(['name' => 'mechanic']);
        $mechanicRole->givePermissionTo([$pExecuteRepair]);

        // Branch Manager: Operational scoping
        $branchManagerRole = Role::create(['name' => 'branch_manager']);
        $branchManagerRole->givePermissionTo([$pUserBranch, $pCreateAgreement, $pRequestService, $pLogBills]);

        // Staff (Driver): Requests only
        $staffRole = Role::create(['name' => 'staff']);
        $staffRole->givePermissionTo([$pRequestService]);


        // 3. Create a Placeholder Branch for local users
        $testBranch = Branch::create([
            'official_name' => 'Addis Ababa HQ Branch',
            'branch_code'   => 'BR-ADDIS-001',
            'city'          => 'Addis Ababa',
            'sub_city'      => 'Bole',
            'woreda'        => '03',
            'contact_phone' => '+251911223344',
            'is_active'     => true,
        ]);


        // 4. Create Initial Users for each role

        // Company Manager (Overall)
        $bossUser = User::create([
            'full_name' => 'General Manager',
            'email'     => 'manager@elisoft.com',
            'password'  => Hash::make('password'),
            'branch_id' => null,
        ]);
        $bossUser->assignRole($bossRole);

        // System Admin (Technical)
        $adminUser = User::create([
            'full_name' => 'System IT Admin',
            'email'     => 'admin@elisoft.com',
            'password'  => Hash::make('password'),
            'branch_id' => null,
        ]);
        $adminUser->assignRole($adminRole);

        // Legal Officer
        $legalUser = User::create([
            'full_name' => 'Legal Officer',
            'email'     => 'legal@elisoft.com',
            'password'  => Hash::make('password'),
            'branch_id' => null,
        ]);
        $legalUser->assignRole($legalRole);

        // Fleet Manager
        $fleetUser = User::create([
            'full_name' => 'Fleet Manager',
            'email'     => 'fleet@elisoft.com',
            'password'  => Hash::make('password'),
            'branch_id' => null,
        ]);
        $fleetUser->assignRole($fleetManagerRole);

        // Financial Officer
        $financeUser = User::create([
            'full_name' => 'Financial Officer',
            'email'     => 'finance@elisoft.com',
            'password'  => Hash::make('password'),
            'branch_id' => null,
        ]);
        $financeUser->assignRole($financeRole);

        // Mechanic
        $mechanicUser = User::create([
            'full_name' => 'Service Provider / Mechanic',
            'email'     => 'mechanic@elisoft.com',
            'password'  => Hash::make('password'),
            'branch_id' => null,
        ]);
        $mechanicUser->assignRole($mechanicRole);

        // Branch Manager (Previously was just manager@elisoft.com, moved that to boss)
        $branchManagerUser = User::create([
            'full_name' => 'Branch Manager User',
            'email'     => 'branch.manager@elisoft.com',
            'password'  => Hash::make('password'),
            'branch_id' => $testBranch->id,
        ]);
        $branchManagerUser->assignRole($branchManagerRole);

        // Staff / Driver
        $staffUser = User::create([
            'full_name' => 'Asset User / Driver',
            'email'     => 'staff@elisoft.com',
            'password'  => Hash::make('password'),
            'branch_id' => $testBranch->id,
        ]);
        $staffUser->assignRole($staffRole);
    }
}
