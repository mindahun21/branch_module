<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
                'roles' => $user ? $user->getRoleNames() : [],
                'can' => $user ? [
                    // Navigation: Who gets to see each section
                    'viewDashboard'  => $user->hasAnyRole(['system_admin', 'company_manager', 'branch_manager', 'fleet_manager', 'legal_officer', 'financial_officer']),
                    'viewUsers'      => $user->hasAnyRole(['system_admin', 'company_manager', 'branch_manager']),
                    'viewBranches'   => $user->hasAnyRole(['system_admin', 'company_manager']),
                    'viewBranchRequests' => $user->hasAnyRole(['system_admin', 'company_manager']),
                    // User Management Actions
                    'createUser'     => $user->hasAnyRole(['system_admin', 'company_manager', 'branch_manager']),
                    // System-level actions
                    'manageSystem'   => $user->hasAnyRole(['system_admin', 'company_manager']),
                    // Branch Workflow 1 Actions
                    'createBranchRequest' => $user->isSystemAdmin(),
                    'approveBranchRequest' => $user->isCompanyManager(),
                    // Agreements
                    'viewAgreements' => $user->hasAnyRole(['system_admin', 'company_manager', 'branch_manager', 'legal_officer', 'fleet_manager', 'financial_officer']),
                    'createOfficeRentAgreement' => $user->hasRole('branch_manager') && $user->branch_id !== null,
                    'authorizeAgreement' => $user->hasAnyRole(['legal_officer', 'company_manager']),
                    'updateOfficeRentAgreement' => $user->hasAnyRole(['system_admin', 'legal_officer', 'branch_manager']),
                ] : [],
            ],
            'notifications' => [
                'unreadCount' => $user ? $user->unreadNotifications()->count() : 0,
            ],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error'   => $request->session()->get('error'),
            ],
        ];
    }
}
