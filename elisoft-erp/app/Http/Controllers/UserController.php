<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Http\Requests\Users\StoreUserRequest;
use App\Http\Requests\Users\UpdateUserRequest;
use App\Models\Branch;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\URL;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        Gate::authorize('viewAny', User::class);

        $authUser = $request->user();
        $isBranchManager = $authUser->isBranchManager();
        $perPage = $request->input('per_page', 10);

        $query = User::with(['roles', 'branch']);

        // ─── BRANCH SCOPING (Security Layer) ──────────────────────────
        // Branch managers are ALWAYS restricted to their branch.
        // They cannot bypass this by passing a different branch_id param.
        if ($isBranchManager) {
            $query->where('branch_id', $authUser->branch_id);
        }

        // "Show Archived" includes soft-deleted records
        if ($request->boolean('archived')) {
            $query->withTrashed();
        }

        $users = $query
            ->when($request->input('search'), function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('full_name', 'ilike', "%{$search}%")
                      ->orWhere('email', 'ilike', "%{$search}%");
                });
            })
            // Only company_manager/system_admin can filter by branch
            ->when(!$isBranchManager && $request->input('branch_id'), function ($query, $branchId) use ($request) {
                $query->where('branch_id', $request->input('branch_id'));
            })
            ->when($request->input('role'), function ($query, $role) {
                $query->role($role);
            })
            ->when($request->filled('is_active'), function ($query) use ($request) {
                $query->where('is_active', $request->input('is_active') === '1');
            })
            ->latest()
            ->paginate($perPage)
            ->withQueryString();

        // Attach per-row UI permissions
        $users->getCollection()->transform(function ($user) {
            return array_merge($user->toArray(), [
                'can' => [
                    'update'  => request()->user()->can('update', $user),
                    'delete'  => request()->user()->can('delete', $user),
                    'restore' => $user->trashed() && request()->user()->can('restore', $user),
                    'resendWelcome' => request()->user()->can('resendWelcome', $user),
                ]
            ]);
        });

        // ─── ROLE LIST (Hierarchy-Aware) ───────────────────────────────
        // Roles visible in Create/Edit modals depend on who is logged in.
        $assignableRoles = match(true) {
            $authUser->isSystemAdmin()    => Role::get(['id', 'name']),
            $authUser->isCompanyManager() => Role::where('name', '!=', 'system_admin')->get(['id', 'name']),
            $authUser->isBranchManager()  => Role::whereIn('name', [
                'fleet_manager', 'legal_officer', 'financial_officer', 'staff', 'mechanic'
            ])->get(['id', 'name']),
            default => collect(),
        };

        return inertia('Users/Index', [
            'users'           => $users,
            'isBranchManager' => $isBranchManager,
            'filters'         => [
                'search'    => $request->input('search'),
                'branch_id' => $request->input('branch_id'),
                'role'      => $request->input('role'),
                'is_active' => $request->input('is_active'),
                'archived'  => $request->boolean('archived'),
            ],
            'branches' => $isBranchManager
                ? collect() // Branch managers don't need the branch filter list
                : Branch::active()->get(['id', 'official_name']),
            'roles' => $assignableRoles,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreUserRequest $request)
    {
        $validated = $request->validated();

        $user = User::create([
            'full_name' => $validated['full_name'],
            'email' => $validated['email'],
            'password' => Hash::make(\Illuminate\Support\Str::random(16)), // Temporary password, user will set their own
            'branch_id' => $validated['branch_id'],
            'phone_number' => $validated['phone_number'] ?? null,
            'is_active' => true,
            'created_by_id' => $request->user()->id,
        ]);

        $user->assignRole($validated['role']);

        // Generate Invitation/Password Reset Link
        $token = Password::createToken($user);
        $invitationLink = url(route('password.reset', [
            'token' => $token,
            'email' => $user->email,
        ], false));

        // Trigger Hybrid Welcome Notification (Email Only)
        $user->notify(new \App\Notifications\UserWelcomeNotification($user, $invitationLink, ['email']));

        return redirect()->route('users.index')->with('success', 'User created successfully and invitation sent.');
    }

    /**
     * Quick-create a user and return JSON (for use in modals that need the user ID back).
     */
    public function quickStore(StoreUserRequest $request)
    {
        $validated = $request->validated();

        $user = User::create([
            'full_name'     => $validated['full_name'],
            'email'         => $validated['email'],
            'password'      => Hash::make(\Illuminate\Support\Str::random(16)),
            'branch_id'     => $validated['branch_id'] ?? null,
            'phone_number'  => $validated['phone_number'] ?? null,
            'is_active'     => true,
            'created_by_id' => $request->user()->id,
        ]);

        $user->assignRole($validated['role']);

        // Send invitation
        $token = Password::createToken($user);
        $invitationLink = url(route('password.reset', [
            'token' => $token,
            'email' => $user->email,
        ], false));
        $user->notify(new \App\Notifications\UserWelcomeNotification($user, $invitationLink, ['email']));

        return response()->json([
            'user' => [
                'id'        => $user->id,
                'full_name' => $user->full_name,
                'email'     => $user->email,
            ]
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(User $user)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(User $user)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateUserRequest $request, User $user)
    {
        $validated = $request->validated();

        // Managers can only update Organization-level details: Role and Branch
        // Users manage their own profile (name, email, phone) separately
        $user->update([
            'branch_id' => $validated['branch_id'],
            'is_active' => $validated['is_active'],
        ]);

        $user->syncRoles([$validated['role']]);

        return redirect()->back()->with('success', 'User updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(User $user)
    {
        Gate::authorize('delete', $user);

        // Deactivate before archiving
        $user->update(['is_active' => false]);
        $user->delete();

        return redirect()->back()->with('success', 'User archived and deactivated successfully.');
    }

    /**
     * Restore the specified resource.
     */
    public function restore($id)
    {
        $user = User::withTrashed()->findOrFail($id);
        
        Gate::authorize('restore', $user);

        $user->restore();
        $user->update(['is_active' => true]);

        return redirect()->back()->with('success', 'User restored and activated successfully.');
    }

    /**
     * Resend the welcome/invitation email.
     */
    public function resendWelcomeEmail(User $user)
    {
        Gate::authorize('resendWelcome', $user);

        if ($user->last_login_at) {
            return redirect()->back()->with('error', 'User has already logged in once.');
        }

        $token = Password::createToken($user);
        $invitationLink = url(route('password.reset', [
            'token' => $token,
            'email' => $user->email,
        ], false));

        $user->notify(new \App\Notifications\UserWelcomeNotification($user, $invitationLink, ['email']));

        return redirect()->back()->with('success', 'Welcome email resent successfully.');
    }
}
