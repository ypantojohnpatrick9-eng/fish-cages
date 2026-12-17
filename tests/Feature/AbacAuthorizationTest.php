<?php

use App\Models\AbacPolicy;
use App\Models\AccessLog;
use App\Models\FishCage;
use App\Models\User;
use App\Services\AbacAuthorizationService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function makeAbacUser(array $attributes = []): User
{
    return User::factory()->create(array_merge([
        'role' => 'Fish Cage Owner',
        'department' => 'External',
        'position' => 'Owner',
        'assigned_area' => 'Malalag Proper',
        'account_status' => 'Active',
    ], $attributes));
}

function makeFishCageForAbac(User $owner, array $attributes = []): FishCage
{
    return FishCage::create(array_merge([
        'cage_code' => 'FC-TEST-001',
        'owner_user_id' => $owner->id,
        'owner_name' => $owner->name,
        'barangay' => 'Malalag Proper',
        'location' => 'Test Bay',
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => '2026-12-09',
        'status' => 'Pending Verification',
    ], $attributes));
}

test('owner can view own cage but cannot view another owner cage', function () {
    $owner = makeAbacUser();
    $other = makeAbacUser(['email' => 'other@example.com']);
    $ownCage = makeFishCageForAbac($owner);
    $otherCage = makeFishCageForAbac($other, ['cage_code' => 'FC-TEST-002']);
    $abac = app(AbacAuthorizationService::class);

    expect($abac->evaluate($owner, 'view', $ownCage)['decision'])->toBe('PERMIT');
    expect($abac->evaluate($owner, 'view', $otherCage)['decision'])->toBe('DENY');
});

test('inspector cannot access a cage outside assigned area', function () {
    $inspector = makeAbacUser([
        'role' => 'Fisheries Inspector',
        'assigned_area' => 'Malalag Proper',
    ]);
    $owner = makeAbacUser(['email' => 'owner-inspector-test@example.com']);
    $cage = makeFishCageForAbac($owner, ['barangay' => 'Pitu']);

    $decision = app(AbacAuthorizationService::class)->evaluate($inspector, 'update', $cage);

    expect($decision['decision'])->toBe('DENY');
    expect(AccessLog::latest()->first()->decision)->toBe('DENY');
});

test('disabled account is denied and fisheries officer cannot delete', function () {
    $disabled = makeAbacUser(['account_status' => 'Disabled']);
    $officer = makeAbacUser([
        'email' => 'officer-test@example.com',
        'role' => 'Municipal Fisheries Officer',
        'assigned_area' => 'Municipal-wide',
    ]);
    $owner = makeAbacUser(['email' => 'owner-officer-test@example.com']);
    $cage = makeFishCageForAbac($owner);
    $abac = app(AbacAuthorizationService::class);

    expect($abac->evaluate($disabled, 'view', $cage)['decision'])->toBe('DENY');
    expect($abac->evaluate($officer, 'delete', $cage)['decision'])->toBe('DENY');
});

test('database deny policies override matching permit policies', function () {
    $owner = makeAbacUser();
    $cage = makeFishCageForAbac($owner);

    AbacPolicy::create([
        'name' => 'Test Reject Owner Updates',
        'description' => 'Deny owner updates for this test policy.',
        'effect' => 'Deny',
        'enabled' => true,
        'conditions' => [
            'roles' => ['Fish Cage Owner'],
            'actions' => ['update'],
            'requires_ownership' => true,
        ],
    ]);

    $decision = app(AbacAuthorizationService::class)->evaluate($owner, 'update', $cage);

    expect($decision['decision'])->toBe('DENY');
    expect($decision['reason'])->toContain('Test Reject Owner Updates');
});

test('account status policy repair prevents an empty deny policy blocking active users', function () {
    $admin = makeAbacUser(['role' => 'Administrator']);

    AbacPolicy::create([
        'name' => 'Administrator Full Access Policy',
        'description' => 'Permit administrators.',
        'effect' => 'Permit',
        'enabled' => true,
        'conditions' => ['roles' => ['Administrator']],
    ]);

    AbacPolicy::create([
        'name' => 'Account Status Policy',
        'description' => 'Disabled accounts are denied protected actions.',
        'effect' => 'Deny',
        'enabled' => true,
        'conditions' => [],
    ]);

    $abac = app(AbacAuthorizationService::class);
    expect($abac->evaluate($admin, 'view_dashboard')['decision'])->toBe('DENY');

    $migration = require database_path('migrations/2026_12_11_000005_repair_account_status_abac_policy.php');
    $migration->up();

    expect($abac->evaluate($admin, 'view_dashboard')['decision'])->toBe('PERMIT');
    expect(AbacPolicy::where('name', 'Account Status Policy')->first()->conditions)
        ->toBe(['account_status' => 'Disabled']);
});

test('dashboard policies authorize active users in every seeded role', function () {
    $users = collect([
        makeAbacUser(['role' => 'Administrator']),
        makeAbacUser(['email' => 'officer-dashboard@example.com', 'role' => 'Municipal Fisheries Officer']),
        makeAbacUser(['email' => 'inspector-dashboard@example.com', 'role' => 'Fisheries Inspector']),
        makeAbacUser(['email' => 'owner-dashboard@example.com']),
    ]);

    $migration = require database_path('migrations/2026_12_11_000006_add_missing_dashboard_policies.php');
    $migration->up();

    $decisions = $users->map(
        fn (User $user) => app(AbacAuthorizationService::class)->evaluate($user, 'view_dashboard')['decision'],
    );

    expect($decisions->all())->toBe(['PERMIT', 'PERMIT', 'PERMIT', 'PERMIT']);
});

test('authorized roles can access the map after registration page policies are installed', function () {
    $owner = makeAbacUser();
    $inspector = makeAbacUser([
        'email' => 'inspector-map@example.com',
        'role' => 'Fisheries Inspector',
        'position' => 'Inspector',
    ]);
    $officer = makeAbacUser([
        'email' => 'officer-map@example.com',
        'role' => 'Municipal Fisheries Officer',
        'position' => 'Officer',
        'assigned_area' => 'Municipal-wide',
    ]);

    $registrationPageMigration = require database_path('migrations/2026_12_16_000001_add_registration_page_abac_policies.php');
    $registrationPageMigration->up();
    $officerPageMigration = require database_path('migrations/2026_12_16_000002_add_officer_registration_page_abac_policy.php');
    $officerPageMigration->up();

    $abac = app(AbacAuthorizationService::class);

    expect($abac->evaluate($owner, 'view_map')['decision'])->toBe('PERMIT');
    expect($abac->evaluate($inspector, 'view_map')['decision'])->toBe('PERMIT');
    expect($abac->evaluate($officer, 'view_map')['decision'])->toBe('PERMIT');
});
