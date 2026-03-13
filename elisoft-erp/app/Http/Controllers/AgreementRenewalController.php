<?php

namespace App\Http\Controllers;

use App\Models\AgreementRenewal;
use App\Models\OfficeRentAgreement;
use App\Models\User;
use App\Notifications\AgreementNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class AgreementRenewalController extends Controller
{
    use AuthorizesRequests;

    public function index(OfficeRentAgreement $agreement)
    {
        $this->authorize('view', $agreement);

        $renewals = AgreementRenewal::where('original_agreement_id', $agreement->id)
            ->with(['renewalAgreement'])
            ->latest()
            ->paginate(10);

        return Inertia::render('Agreements/Renewals/Index', [
            'agreement' => $agreement->load(['branch', 'landlord']),
            'renewals' => $renewals,
        ]);
    }

    public function show(OfficeRentAgreement $agreement, AgreementRenewal $renewal)
    {
        $this->authorize('view', $agreement);

        return Inertia::render('Agreements/Renewals/Show', [
            'originalAgreement' => $agreement->load(['branch', 'landlord']),
            'renewal' => $renewal->load(['renewalAgreement', 'approver']),
        ]);
    }

    public function store(Request $request, OfficeRentAgreement $agreement)
    {
        $request->validate([
            'renewal_type' => 'required|in:Standard Renewal,Amendment',
            'agreement_id_code' => 'required|string|max:50',
            'monthly_rent' => 'required|numeric|min:0',
            'payment_cycle' => 'required|in:Monthly,Quarterly,Bi-Annually,Annually',
            // 'start_date' => 'required|date', // Removed, handled it automatically
            'end_date' => 'required|date|after:start_date',
            'scanned_copy' => 'required|file|mimes:pdf,jpg,jpeg,png|max:10240',
            'notes' => 'nullable|string',
        ]);

        $this->authorize('renew', $agreement);

        // ---- AUTOMATE START DATE ----
        // The new start date should be exactly one day after the current agreement ends
        $startDate = \Carbon\Carbon::parse($agreement->end_date)->addDay()->format('Y-m-d');

        $filePath = null;
        if ($request->hasFile('scanned_copy')) {
            $filePath = $request->file('scanned_copy')->store('agreements', 'public');
        }

        // Calculate rent change
        $rentChange = 0;
        if ($agreement->monthly_rent > 0) {
            $rentChange = (($request->monthly_rent - $agreement->monthly_rent) / $agreement->monthly_rent) * 100;
        }

        // Create new agreement record
        $newAgreement = OfficeRentAgreement::create([
            'branch_id' => $agreement->branch_id,
            'landlord_id' => $agreement->landlord_id,
            'agreement_id_code' => $request->agreement_id_code,
            'monthly_rent' => $request->monthly_rent,
            'payment_cycle' => $request->payment_cycle,
            'start_date' => $startDate,
            'end_date' => $request->end_date,
            'scanned_copy_path' => $filePath,
            'auth_status' => 'pending_legal', 
        ]);

        // Create renewal audit log
        $renewalRecord = AgreementRenewal::create([
            'original_agreement_id' => $agreement->id,
            'renewal_agreement_id' => $newAgreement->id,
            'renewal_type' => $request->renewal_type,
            'rent_change_percentage' => $rentChange,
            'status' => 'pending',
            'notes' => $request->notes,
            'renewal_date' => now(),
        ]);

        // ---- NOTIFY GLOBAL ROLES ABOUT NEW RENEWAL REQUEST ----
        $reviewers = User::role(['system_admin', 'company_manager', 'legal_officer'])->get();
        $branchName = $agreement->branch ? $agreement->branch->official_name : 'Unknown Branch';

        $payload = [
            'branch_name' => $branchName,
            'agreement_code' => $agreement->agreement_id_code,
            'invitation_link' => route('agreement-renewals.show', [
                'agreement' => $agreement->id,
                'renewal' => $renewalRecord->id
            ]),
        ];

        foreach ($reviewers as $reviewer) {
            $reviewer->notify(new AgreementNotification('agreement_renewal_alert', $payload));
        }

        return redirect()->back()->with('success', 'Renewal requested and submitted for management review.');
    }

    public function approve(Request $request, AgreementRenewal $renewal)
    {
        $oldAgreement = OfficeRentAgreement::findOrFail($renewal->original_agreement_id);
        
        $this->authorize('authorizeAgreement', $oldAgreement);

        $newAgreement = OfficeRentAgreement::findOrFail($renewal->renewal_agreement_id);
        
        // Mark the new agreement as 'scheduled' — it will automatically activate
        // when the old agreement's end_date passes (via the daily scheduler job).
        // The old agreement remains 'active' until that point.
        $newAgreement->update([
            'auth_status' => 'scheduled',
            'legal_auth_by' => $request->user()->id
        ]);
        
        $renewal->update([
            'status' => 'approved',
            'approved_by_id' => $request->user()->id
        ]);

        // ---- NOTIFY RELEVANT PARTIES ABOUT RENEWAL APPROVAL ----
        $this->notifyRenewalStatus($renewal, 'Approved');
        
        return redirect()->route('agreements.index')->with('success', 'Agreement renewal approved. It will automatically activate when the current agreement expires.');
    }

    public function reject(Request $request, AgreementRenewal $renewal)
    {
        $oldAgreement = OfficeRentAgreement::findOrFail($renewal->original_agreement_id);
        $this->authorize('authorizeAgreement', $oldAgreement);

        $newAgreement = OfficeRentAgreement::findOrFail($renewal->renewal_agreement_id);
        
        $newAgreement->update([
            'auth_status' => 'rejected',
            'legal_auth_by' => $request->user()->id
        ]);

        $renewal->update([
            'status' => 'rejected',
            'approved_by_id' => $request->user()->id
        ]);

        // ---- NOTIFY RELEVANT PARTIES ABOUT RENEWAL REJECTION ----
        $this->notifyRenewalStatus($renewal, 'Rejected');

        return redirect()->route('agreements.index')->with('success', 'Agreement renewal request has been rejected.');
    }

    /**
     * Helper to notify all relevant parties about a renewal status change.
     */
    private function notifyRenewalStatus(AgreementRenewal $renewal, string $status)
    {
        $agreement = $renewal->originalAgreement;
        $payload = [
            'agreement_code' => $agreement->agreement_id_code,
            'branch_name' => $agreement->branch->official_name ?? 'Branch',
            'status' => $status,
            'invitation_link' => route('agreement-renewals.show', [
                'agreement' => $agreement->id,
                'renewal' => $renewal->id
            ]),
        ];

        // 1. Notify Branch Manager
        $branchManager = User::where('branch_id', $agreement->branch_id)->role('branch_manager')->first();
        if ($branchManager) {
            $branchManager->notify(new AgreementNotification('agreement_renewal_status_alert', $payload));
        }

        // 2. Notify Global Roles
        $management = User::role(['system_admin', 'company_manager', 'legal_officer'])->get();
        foreach ($management as $user) {
            $user->notify(new AgreementNotification('agreement_renewal_status_alert', $payload));
        }
    }
}
