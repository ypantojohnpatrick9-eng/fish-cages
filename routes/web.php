<?php

use App\Http\Controllers\AbacPolicyController;
use App\Http\Controllers\AccessLogController;
use App\Http\Controllers\CageMonitoringController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FishCageController;
use App\Http\Controllers\FishSpeciesController;
use App\Http\Controllers\InspectionController;
use App\Http\Controllers\OwnerPortalController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\UserAttributeController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'active.account'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('my-fish-cages', [OwnerPortalController::class, 'cages'])->name('my-fish-cages');
    Route::get('my-applications', [OwnerPortalController::class, 'applications'])->name('my-applications');
    Route::get('announcements-notifications', [OwnerPortalController::class, 'announcementsNotifications'])->name('announcements-notifications');
    Route::get('inspection-updates', [OwnerPortalController::class, 'inspectionUpdates'])->name('inspection-updates');
    Route::get('help-contact', [OwnerPortalController::class, 'helpContact'])->name('help-contact');
    Route::get('fish-cage-map', [FishCageController::class, 'map'])->name('fish-cage-map');
    Route::get('cage-monitoring', [CageMonitoringController::class, 'index'])->name('cage-monitoring');
    Route::post('cage-monitoring', [CageMonitoringController::class, 'store'])->name('cage-monitoring.store');
    Route::patch('cage-monitoring/{record}', [CageMonitoringController::class, 'update'])->name('cage-monitoring.update');
    Route::get('inspection-management', [InspectionController::class, 'index'])->name('inspection-management');
    Route::post('inspections', [InspectionController::class, 'store'])->name('inspections.store');
    Route::post('inspections/{inspection}/complete', [InspectionController::class, 'complete'])->name('inspections.complete');
    Route::get('reports', [ReportController::class, 'index'])->name('reports');
    Route::get('reports/export', [ReportController::class, 'export'])->name('reports.export');

    Route::get('fish-cage-registry', [FishCageController::class, 'index'])->name('fish-cage-registry');
    Route::get('fish-species', [FishSpeciesController::class, 'index'])->name('fish-species');
    Route::post('fish-species', [FishSpeciesController::class, 'store'])->name('fish-species.store');
    Route::patch('fish-species/{fishSpecies}', [FishSpeciesController::class, 'update'])->name('fish-species.update');
    Route::post('fish-cages', [FishCageController::class, 'store'])->name('fish-cages.store');
    Route::patch('fish-cages/{fishCage}', [FishCageController::class, 'update'])->name('fish-cages.update');
    Route::delete('fish-cages/{fishCage}', [FishCageController::class, 'destroy'])->name('fish-cages.destroy');
    Route::post('fish-cages/{fishCage}/approve', [FishCageController::class, 'approve'])->name('fish-cages.approve');
    Route::post('fish-cages/{fishCage}/verify', [FishCageController::class, 'verify'])->name('fish-cages.verify');
    Route::get('fish-cage-documents/{document}', [FishCageController::class, 'downloadDocument'])->name('fish-cage-documents.download');

    Route::get('user-management', [UserAttributeController::class, 'index'])->name('user-management');
    Route::post('users', [UserAttributeController::class, 'store'])->name('users.store');
    Route::patch('users/{user}/attributes', [UserAttributeController::class, 'update'])->name('users.attributes.update');
    Route::get('owner-accounts', [UserAttributeController::class, 'ownerAccounts'])->name('owner-accounts');
    Route::post('owner-accounts', [UserAttributeController::class, 'storeOwnerAccount'])->name('owner-accounts.store');

    Route::get('abac-policies', [AbacPolicyController::class, 'index'])->name('abac-policies');
    Route::post('abac-policies', [AbacPolicyController::class, 'store'])->name('abac-policies.store');
    Route::patch('abac-policies/{policy}', [AbacPolicyController::class, 'update'])->name('abac-policies.update');
    Route::delete('abac-policies/{policy}', [AbacPolicyController::class, 'destroy'])->name('abac-policies.destroy');
    Route::post('abac-policies/test', [AbacPolicyController::class, 'test'])->name('abac-policies.test');

    Route::get('access-logs', [AccessLogController::class, 'index'])->name('access-logs');
});

require __DIR__.'/settings.php';
