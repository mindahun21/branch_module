<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\UserController;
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
    Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
    Route::post('/users/{id}/restore', [UserController::class, 'restore'])->name('users.restore');

    // Branch Lifecycle (Requests)
    Route::get('/branch-requests', [\App\Http\Controllers\BranchRequestController::class, 'index'])->name('branch-requests.index');
    Route::post('/branch-requests', [\App\Http\Controllers\BranchRequestController::class, 'store'])->name('branch-requests.store');
    Route::patch('/branch-requests/{branchRequest}/status', [\App\Http\Controllers\BranchRequestController::class, 'updateStatus'])->name('branch-requests.update-status');

    // Branch Management
    Route::get('/branches', [\App\Http\Controllers\BranchController::class, 'index'])->name('branches.index');
    Route::get('/branches/{branch}', [\App\Http\Controllers\BranchController::class, 'show'])->name('branches.show');

    // Notifications API (for bell icon dropdown)
    Route::get('/notifications', [\App\Http\Controllers\NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/{id}/read', [\App\Http\Controllers\NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [\App\Http\Controllers\NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');

});

require __DIR__.'/auth.php';

