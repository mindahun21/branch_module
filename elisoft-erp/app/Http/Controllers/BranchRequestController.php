<?php

namespace App\Http\Controllers;

use App\Models\BranchRequest;
use App\Models\Branch;
use App\Http\Requests\StoreBranchRequestRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Gate;

class BranchRequestController extends Controller
{
    /**
     * Display a listing of branch expansion requests.
     */
    public function index(Request $request)
    {
        Gate::authorize('viewAny', BranchRequest::class);

        $perPage = $request->input('per_page', 10);
        $search = $request->input('search');

        $requests = BranchRequest::with(['requester'])
            ->when($search, function ($query, $search) {
                $query->where('proposed_name', 'ilike', "%{$search}%")
                      ->orWhere('geographic_location', 'ilike', "%{$search}%");
            })
            ->latest()
            ->paginate($perPage)
            ->withQueryString();

        $unassignedManagers = \App\Models\User::role('branch_manager')
            ->whereNull('branch_id')
            ->get(['id', 'full_name', 'email']);
        
        $roles = \Spatie\Permission\Models\Role::all(['id', 'name']);
        $allBranches = Branch::all(['id', 'official_name']);

        return Inertia::render('BranchRequests/Index', [
            'requests' => $requests,
            'unassignedManagers' => $unassignedManagers,
            'roles' => $roles,
            'allBranches' => $allBranches,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    /**
     * Store a newly created branch request.
     */
    public function store(StoreBranchRequestRequest $request)
    {
        Gate::authorize('create', BranchRequest::class);

        $branchRequest = BranchRequest::create([
            'requester_id' => $request->user()->id,
            'proposed_name' => $request->proposed_name,
            'geographic_location' => $request->geographic_location,
            'proposed_budget' => $request->proposed_budget,
            'justification' => $request->justification,
            'status' => 'pending',
        ]);

        // Notify Company Managers
        $managers = \App\Models\User::role('company_manager')->get();
        foreach ($managers as $manager) {
            $manager->notify(new \App\Notifications\BranchRequestNotification(
                'branch_request_alert', // specific notification type
                [
                    'full_name' => $manager->full_name,
                    'branch_name' => $branchRequest->proposed_name,
                    'budget' => number_format($branchRequest->proposed_budget),
                    'invitation_link' => route('branch-requests.show', $branchRequest->id),
                ]
            ));
        }

        return redirect()->back()->with('success', 'Branch expansion request submitted successfully.');
    }

    /**
     * Display a specific branch request.
     */
    public function show(Request $request, BranchRequest $branchRequest)
    {
        Gate::authorize('viewAny', BranchRequest::class); // using viewAny since view policy might not exist

        $branchRequest->load(['requester']);

        $unassignedManagers = \App\Models\User::role('branch_manager')
            ->whereNull('branch_id')
            ->get(['id', 'full_name', 'email']);
        
        $roles = \Spatie\Permission\Models\Role::all(['id', 'name']);
        $allBranches = Branch::all(['id', 'official_name']);

        return Inertia::render('BranchRequests/Show', [
            'branchRequest' => $branchRequest,
            'unassignedManagers' => $unassignedManagers,
            'roles' => $roles,
            'allBranches' => $allBranches,
        ]);
    }

    /**
     * Update the status of a branch request (Approve/Reject).
     */
    public function updateStatus(Request $request, BranchRequest $branchRequest)
    {
        Gate::authorize('approveOrReject', $branchRequest);

        $validated = $request->validate([
            'status'        => 'required|in:approved,rejected',
            'official_name' => 'required_if:status,approved|string|max:255',
            'manager_id'    => 'required_if:status,approved|exists:users,id',
            'proposed_budget' => 'nullable|numeric|min:0',
        ]);

        $branchRequest->update([
            'status' => $request->status,
        ]);

        if ($request->status === 'approved') {
            // Update budget if provided
            if (!empty($validated['proposed_budget'])) {
                $branchRequest->update(['proposed_budget' => $validated['proposed_budget']]);
            }

            // 1. Create the final Branch record
            $branch = Branch::create([
                'request_id' => $branchRequest->id,
                'official_name' => $validated['official_name'],
                'branch_code' => 'BR-' . strtoupper(Str::random(3)) . '-' . rand(100, 999),
                'city' => $this->extractCity($branchRequest->geographic_location),
                'is_active' => true,
            ]);

            // 2. Assign the Manager to this branch
            $manager = \App\Models\User::findOrFail($validated['manager_id']);
            $manager->update(['branch_id' => $branch->id]);

            // 3. Notify the Manager (Hybrid)
            $manager->notify(new \App\Notifications\BranchAssignmentNotification(
                'branch_assigned_alert',
                [
                    'full_name'       => $manager->full_name,
                    'branch_name'     => $branch->official_name,
                    'invitation_link' => route('agreements.create'),
                ]
            ));
        }

        return redirect()->route('branch-requests.show', $branchRequest->id)
            ->with('success', "Request marked as {$request->status}.");
    }

    /**
     * Helper to extract city from location string (simple mock for now).
     */
    protected function extractCity(string $location): string
    {
        $parts = explode(',', $location);
        return trim($parts[0]);
    }
}
