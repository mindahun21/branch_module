<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\BranchController;
use App\Http\Controllers\BranchRequestController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\OfficeRentAgreementController;
use App\Http\Controllers\AgreementRenewalController;

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Root: redirect to login if unauthenticated, dashboard if authenticated
Route::get('/', function () {
    return redirect()->route('login');
});

// ERP Dashboard — protected, requires auth + email verification
Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

// Profile management — protected
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // User Management
    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::post('/users/quick-create', [UserController::class, 'quickStore'])->name('users.quick-create');
    Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
    Route::post('/users/{id}/restore', [UserController::class, 'restore'])->name('users.restore');
    Route::post('/users/{user}/resend-welcome', [UserController::class, 'resendWelcomeEmail'])->name('users.resend-welcome');

    // Branch Lifecycle (Requests)
    Route::get('/branch-requests', [BranchRequestController::class, 'index'])->name('branch-requests.index');
    Route::post('/branch-requests', [BranchRequestController::class, 'store'])->name('branch-requests.store');
    Route::get('/branch-requests/{branchRequest}', [BranchRequestController::class, 'show'])->name('branch-requests.show');
    Route::patch('/branch-requests/{branchRequest}/status', [BranchRequestController::class, 'updateStatus'])->name('branch-requests.update-status');

    // Branch Management
    Route::get('/branches', [BranchController::class, 'index'])->name('branches.index');
    Route::get('/branches/{branch}', [BranchController::class, 'show'])->name('branches.show');

    // Notifications API (for bell icon dropdown)
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');

    // Agreements Lifecycle
    Route::resource('agreements', OfficeRentAgreementController::class);
    Route::patch('/agreements/{agreement}/status', [OfficeRentAgreementController::class, 'updateStatus'])->name('agreements.update-status');
    Route::post('/agreements/{agreement}/renew', [AgreementRenewalController::class, 'store'])->name('agreements.renew');
    Route::post('/agreements/{agreement}/terminate', [OfficeRentAgreementController::class, 'terminate'])->name('agreements.terminate');
    Route::patch('/agreement-renewals/{renewal}/approve', [AgreementRenewalController::class, 'approve'])->name('agreement-renewals.approve');
    Route::patch('/agreement-renewals/{renewal}/reject', [AgreementRenewalController::class, 'reject'])->name('agreement-renewals.reject');
    Route::get('/agreements/{agreement}/renewals', [AgreementRenewalController::class, 'index'])->name('agreement-renewals.index');
    Route::get('/agreements/{agreement}/renewals/{renewal}', [AgreementRenewalController::class, 'show'])->name('agreement-renewals.show');
});

require __DIR__.'/auth.php';

