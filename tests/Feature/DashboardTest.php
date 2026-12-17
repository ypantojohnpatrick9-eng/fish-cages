<?php

use App\Models\FishCage;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
});

test('authenticated users can visit the fish cage map', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('fish-cage-map'));
    $response->assertOk();
});

test('authenticated users can visit the fish cage registry', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('fish-cage-registry'));
    $response->assertOk();
});

test('authenticated users can visit cage monitoring and inspections', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $this->get(route('cage-monitoring'))->assertOk();
    $this->get(route('inspection-management'))->assertOk();
});

test('authenticated users can visit the abac prototype pages', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $this->get(route('user-management'))->assertOk();
    $this->get(route('abac-policies'))->assertOk();
    $this->get(route('access-logs'))->assertOk();
});

test('authenticated users can visit reports and analytics', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $this->get(route('reports'))->assertOk();
});

test('ordinary owner cannot visit user administration or policy management', function () {
    $owner = User::factory()->create([
        'role' => 'Fish Cage Owner',
        'account_status' => 'Active',
    ]);

    $this->actingAs($owner);

    $this->get(route('user-management'))->assertForbidden();
    $this->get(route('abac-policies'))->assertForbidden();
    $this->get(route('access-logs'))->assertForbidden();
});

test('dashboard statistics come from authorized fish cage records', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $otherOwner = User::factory()->create(['role' => 'Fish Cage Owner']);

    FishCage::create([
        'cage_code' => 'FC-DASH-001',
        'owner_user_id' => $owner->id,
        'owner_name' => $owner->name,
        'barangay' => 'Malalag Proper',
        'location' => 'Dashboard Bay',
        'latitude' => 6.5948,
        'longitude' => 125.4026,
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Active',
    ]);

    FishCage::create([
        'cage_code' => 'FC-DASH-002',
        'owner_user_id' => $otherOwner->id,
        'owner_name' => $otherOwner->name,
        'barangay' => 'Pitu',
        'location' => 'Other Bay',
        'latitude' => 6.5900,
        'longitude' => 125.4000,
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Pending Verification',
    ]);

    $this->actingAs($owner)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('owner-dashboard')
            ->where('summary.total', 1)
            ->where('summary.active', 1)
            ->where('summary.pending', 0)
            ->has('cages', 1)
            ->where('cages.0.cage_code', 'FC-DASH-001'),
        );
});

test('administrator receives the operational dashboard', function () {
    $admin = User::factory()->create(['role' => 'Administrator']);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->has('areaDistribution')
            ->has('statusDistribution'),
        );
});

test('unverified owner can access the owner dashboard', function () {
    $owner = User::factory()->unverified()->create([
        'role' => 'Fish Cage Owner',
    ]);

    $this->actingAs($owner)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('owner-dashboard')
            ->where('summary.total', 0),
        );
});
