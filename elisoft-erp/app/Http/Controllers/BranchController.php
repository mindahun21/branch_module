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
        $search = $request->input('search');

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

        return Inertia::render('Branches/Index', [
            'branches' => $branches,
            'filters' => ['search' => $search, 'per_page' => $perPage],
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
