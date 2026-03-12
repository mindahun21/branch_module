<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\BranchRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BranchController extends Controller
{
    /**
     * Display a listing of branches.
     */
    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 10);
        $tab = $request->input('tab', 'branches');
        $search = $request->input('search');

        $branches = null;
        $branchRequests = null;

        if ($tab === 'branches') {
            $branches = Branch::with(['users' => function ($query) {
                $query->role('branch_manager');
            }])
            ->withCount('users')
            ->when($search, function ($query, $search) {
                $query->where('official_name', 'ilike', "%{$search}%")
                      ->orWhere('branch_code', 'ilike', "%{$search}%");
            })
            ->latest()
            ->paginate($perPage)
            ->withQueryString();
        }

        $pendingRequestsCount = 0;
        $unassignedManagers = [];
        $roles = [];
        $allBranches = [];

        if ($request->user()->isSystemAdmin() || $request->user()->isCompanyManager()) {
            $pendingRequestsCount = BranchRequest::where('status', 'pending')->count();
            
            if ($tab === 'requests') {
                $branchRequests = BranchRequest::with(['requester'])
                    ->when($search, function ($query, $search) {
                        $query->where('proposed_name', 'ilike', "%{$search}%")
                              ->orWhere('geographic_location', 'ilike', "%{$search}%");
                    })
                    ->latest()
                    ->paginate($perPage)
                    ->withQueryString();
            }

            $unassignedManagers = \App\Models\User::role('branch_manager')
                ->whereNull('branch_id')
                ->get(['id', 'full_name', 'email']);
            
            $roles = \Spatie\Permission\Models\Role::all(['id', 'name']);
            $allBranches = Branch::all(['id', 'official_name']);
        }

        return Inertia::render('Branches/Index', [
            'branches' => $branches,
            'branchRequests' => $branchRequests,
            'filters' => ['search' => $search, 'tab' => $tab, 'per_page' => $perPage],
            'pendingRequestsCount' => $pendingRequestsCount,
            'unassignedManagers' => $unassignedManagers,
            'roles' => $roles,
            'allBranches' => $allBranches,
        ]);
    }

    /**
     * Display the specified branch.
     */
    public function show(Branch $branch)
    {
        $branch->load(['users.roles', 'rentAgreements', 'activeAgreement.landlord']);
        
        return Inertia::render('Branches/Show', [
            'branch' => $branch,
        ]);
    }
}
