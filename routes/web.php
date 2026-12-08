<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::inertia('fish-cage-map', 'fish-cage-map')->name('fish-cage-map');
    Route::inertia('fish-cage-registry', 'fish-cage-registry')->name('fish-cage-registry');
    Route::inertia('ml-detection', 'ml-detection')->name('ml-detection');
    Route::inertia('cage-monitoring', 'cage-monitoring')->name('cage-monitoring');
    Route::inertia('inspection-management', 'inspection-management')->name('inspection-management');
    Route::inertia('user-management', 'user-management')->name('user-management');
    Route::inertia('abac-policies', 'abac-policies')->name('abac-policies');
    Route::inertia('access-logs', 'access-logs')->name('access-logs');
    Route::inertia('reports', 'reports')->name('reports');
});

require __DIR__.'/settings.php';
