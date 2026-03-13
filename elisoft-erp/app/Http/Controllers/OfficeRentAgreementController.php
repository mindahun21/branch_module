<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOfficeRentAgreementRequest;
use App\Http\Requests\UpdateOfficeRentAgreementRequest;
use App\Models\Landlord;
use App\Models\OfficeRentAgreement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class OfficeRentAgreementController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request)
    {
        $this->authorize('viewAny', OfficeRentAgreement::class);

        $query = OfficeRentAgreement::with(['branch', 'landlord', 'legalAuthorizer']);

        // Default visible statuses (hide historical/archived records)
        $defaultStatuses = ['active', 'pending_legal', 'scheduled'];
        $statusFilter = $request->input('status', 'live'); // 'live' or 'history'
        if ($statusFilter === 'history') {
            $query->whereIn('auth_status', ['renewed', 'expired', 'rejected', 'terminated']);
        } else {
            $query->whereIn('auth_status', $defaultStatuses);
        }

        // Filter for branch manager
        $hasActiveAgreement = false;
        if ($request->user()->hasRole('branch_manager')) {
            $branchId = $request->user()->branch_id;
            $query->where('branch_id', $branchId);
            $hasActiveAgreement = OfficeRentAgreement::where('branch_id', $branchId)
                ->whereIn('auth_status', ['active', 'scheduled'])
                ->exists();
        }

        $agreements = $query->latest()->paginate(10);

        return Inertia::render('Agreements/Index', [
            'agreements'         => $agreements,
            'hasActiveAgreement' => $hasActiveAgreement,
            'currentFilter'      => $statusFilter,
        ]);
    }

    public function create()
    {
        $this->authorize('create', OfficeRentAgreement::class);

        return Inertia::render('Agreements/Create');
    }

    public function store(StoreOfficeRentAgreementRequest $request)
    {
        $validated = $request->validated();
        $user = $request->user();

        // 1. Handle File Upload (Outside Transaction)
        $filePath = null;
        if ($request->hasFile('scanned_copy')) {
            $filePath = $request->file('scanned_copy')->store('agreements', 'public');
        }

        try {
            return DB::transaction(function () use ($validated, $user, $filePath) {
                // 2. Create or Update Landlord (Handle duplicate TIN gracefully)
                $landlord = Landlord::updateOrCreate(
                    ['tin_number' => $validated['landlord_tin_number']],
                    [
                        'full_name' => $validated['landlord_full_name'],
                        'account_number' => $validated['landlord_account_number'],
                        'bank_name' => $validated['landlord_bank_name'],
                        'contact_phone' => $validated['landlord_contact_phone'],
                    ]
                );

                // 3. Auto-generate Agreement ID if not provided
                $agreementIdCode = $validated['agreement_id_code'];
                if (!$agreementIdCode) {
                    $count = OfficeRentAgreement::count() + 1;
                    $agreementIdCode = 'AG-' . date('Y') . '-' . str_pad($count, 5, '0', STR_PAD_LEFT);
                }

                // 4. Create Agreement
                $agreement = OfficeRentAgreement::create([
                    'branch_id' => $user->branch_id,
                    'landlord_id' => $landlord->id,
                    'agreement_id_code' => $agreementIdCode,
                    'monthly_rent' => $validated['monthly_rent'],
                    'payment_cycle' => $validated['payment_cycle'],
                    'start_date' => $validated['start_date'],
                    'end_date' => $validated['end_date'],
                    'scanned_copy_path' => $filePath,
                    'auth_status' => 'pending_legal', // Fixed: was 'pending', must match enum
                ]);

                // Trigger Notification for Legal Officer
                $legalOfficers = \App\Models\User::role('legal_officer')->get();
                $payload = [
                    'branch_name' => $user->branch->official_name ?? 'Unknown',
                    'full_name' => $user->full_name,
                    'invitation_link' => route('agreements.show', $agreement->id),
                ];

                foreach ($legalOfficers as $legalOfficer) {
                    $legalOfficer->notify(new \App\Notifications\AgreementNotification('agreement_review_alert', $payload));
                }

                return redirect()->route('agreements.index')->with('success', 'Agreement created and submitted for legal review.');
            });
        } catch (\Exception $e) {
            // Clean up the uploaded file if database insert fails
            if ($filePath) {
                Storage::disk('public')->delete($filePath);
            }
            throw $e;
        }
    }

    public function show(Request $request, OfficeRentAgreement $agreement)
    {
        $this->authorize('view', $agreement);

        $agreement->load(['branch.branchManager', 'landlord', 'legalAuthorizer', 'renewalRecord', 'previousAgreementRecord']);

        $hasPendingRenewal = \App\Models\AgreementRenewal::where('original_agreement_id', $agreement->id)
            ->whereIn('status', ['pending', 'approved'])
            ->exists();

        // Build the predecessor agreement history chain
        $history = [];
        $currentId = $agreement->id;
        for ($i = 0; $i < 10; $i++) { // cap at 10 generations
            $renewalLink = \App\Models\AgreementRenewal::where('renewal_agreement_id', $currentId)
                ->with('originalAgreement.landlord')
                ->first();
            if (!$renewalLink || !$renewalLink->originalAgreement) break;
            $history[] = $renewalLink->originalAgreement;
            $currentId = $renewalLink->originalAgreement->id;
        }

        return Inertia::render('Agreements/Show', [
            'agreement'        => $agreement,
            'can'              => [
                'renew' => $request->user()->can('renew', $agreement),
            ],
            'hasPendingRenewal' => $hasPendingRenewal,
            'agreementHistory'  => $history,
        ]);
    }

    public function update(UpdateOfficeRentAgreementRequest $request, OfficeRentAgreement $agreement)
    {
        $validated = $request->validated();

        $dataToUpdate = [
            'agreement_id_code' => $validated['agreement_id_code'],
            'monthly_rent' => $validated['monthly_rent'],
            'payment_cycle' => $validated['payment_cycle'],
            'start_date' => $validated['start_date'],
            'end_date' => $validated['end_date'],
        ];

        if ($request->hasFile('scanned_copy')) {
            // Delete old file
            if ($agreement->scanned_copy_path) {
                Storage::disk('public')->delete($agreement->scanned_copy_path);
            }
            $dataToUpdate['scanned_copy_path'] = $request->file('scanned_copy')->store('agreements', 'public');
        }

        $agreement->update($dataToUpdate);

        return redirect()->back()->with('success', 'Agreement updated successfully.');
    }

    public function updateStatus(Request $request, OfficeRentAgreement $agreement)
    {
        $this->authorize('authorizeAgreement', $agreement);

        $validated = $request->validate([
            'status' => 'required|in:active,rejected',
        ]);

        $agreement->update([
            'auth_status' => $validated['status'],
            'legal_auth_by' => $request->user()->id,
        ]);

        // ---- TRIGGER NOTIFICATIONS ----
        $payload = [
            'agreement_code' => $agreement->agreement_id_code,
            'branch_name' => $agreement->branch->official_name ?? 'Unknown',
            'status' => $validated['status'] === 'active' ? 'Approved' : 'Rejected',
            'invitation_link' => route('agreements.show', $agreement->id),
        ];

        // 1. Notify Branch Manager (the one assigned to the branch)
        if ($agreement->branch && $agreement->branch->branchManager) {
            $agreement->branch->branchManager->notify(new \App\Notifications\AgreementNotification('branch_agrement_status_alert', $payload));
        }

        // 2. Notify Management (System Admin and Company Manager)
        $management = \App\Models\User::role(['system_admin', 'company_manager', 'financial_officer'])->get();
        foreach ($management as $admin) {
            $admin->notify(new \App\Notifications\AgreementNotification('branch_agrement_status_alert', $payload));
        }

        $message = $validated['status'] === 'active' ? 'Agreement approved and activated.' : 'Agreement rejected.';

        return redirect()->back()->with('success', $message);
    }
}
