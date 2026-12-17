<?php

use App\Models\FishCage;
use App\Models\FishCageInspection;
use App\Models\FishCageRegistrationDecision;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function createOwnerPortalCage(User $owner, string $code, array $overrides = []): FishCage
{
    return FishCage::create(array_merge([
        'cage_code' => $code,
        'owner_user_id' => $owner->id,
        'owner_name' => $owner->name,
        'barangay' => 'Baybay',
        'location' => 'Malalag Bay',
        'latitude' => 6.6027,
        'longitude' => 125.4094,
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Pending Verification',
    ], $overrides));
}

test('owner cage pages show only the authenticated owners records', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $otherOwner = User::factory()->create(['role' => 'Fish Cage Owner']);
    createOwnerPortalCage($owner, 'FC-OWNER-001');
    createOwnerPortalCage($otherOwner, 'FC-OWNER-002');

    $this->actingAs($owner)
        ->get(route('my-fish-cages'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('my-fish-cages')
            ->has('cages', 1)
            ->where('cages.0.cage_code', 'FC-OWNER-001'),
        );

    $this->get(route('fish-cage-registry'))
        ->assertRedirect(route('my-fish-cages'));
});

test('owner applications show only their submissions and staff remarks', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $otherOwner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $officer = User::factory()->create(['role' => 'Municipal Fisheries Officer']);
    $cage = createOwnerPortalCage($owner, 'FC-APP-001', [
        'status' => 'Correction Requested',
    ]);
    $otherCage = createOwnerPortalCage($otherOwner, 'FC-APP-002');

    FishCageRegistrationDecision::create([
        'fish_cage_id' => $cage->id,
        'actor_user_id' => $officer->id,
        'previous_status' => 'Pending Verification',
        'status' => 'Correction Requested',
        'notes' => 'Please verify the coordinates.',
    ]);
    FishCageRegistrationDecision::create([
        'fish_cage_id' => $cage->id,
        'actor_user_id' => $owner->id,
        'previous_status' => null,
        'status' => 'Pending Verification',
        'notes' => 'Private owner note.',
    ]);
    FishCageRegistrationDecision::create([
        'fish_cage_id' => $otherCage->id,
        'actor_user_id' => $officer->id,
        'previous_status' => 'Pending Verification',
        'status' => 'Rejected',
        'notes' => 'Another owners note.',
    ]);

    $this->actingAs($owner)
        ->get(route('my-applications'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('my-applications')
            ->has('applications', 1)
            ->where('applications.0.reference', 'FC-APP-001')
            ->where('applications.0.status', 'Requires Correction')
            ->where('applications.0.staff_remarks', 'Please verify the coordinates.')
            ->where('applications.0.can_respond', true)
            ->has('applications.0.staff_decisions', 1)
            ->where('applications.0.staff_decisions.0.remarks', 'Please verify the coordinates.'),
        );
});

test('owner inspection updates contain only owned cages and completed results', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $otherOwner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $inspector = User::factory()->create(['role' => 'Fisheries Inspector']);
    $cage = createOwnerPortalCage($owner, 'FC-INSP-OWNER-001');
    $otherCage = createOwnerPortalCage($otherOwner, 'FC-INSP-OWNER-002');

    FishCageInspection::create([
        'inspection_code' => 'INS-OWNER-0001',
        'fish_cage_id' => $cage->id,
        'assigned_inspector_id' => $inspector->id,
        'scheduled_date' => now()->subDay()->toDateString(),
        'status' => 'Completed',
        'findings' => 'Netting is in good condition.',
        'recommendations' => 'Continue routine maintenance.',
    ]);
    FishCageInspection::create([
        'inspection_code' => 'INS-OWNER-0002',
        'fish_cage_id' => $otherCage->id,
        'assigned_inspector_id' => $inspector->id,
        'scheduled_date' => now()->addDay()->toDateString(),
        'status' => 'Completed',
        'findings' => 'Do not expose another owners data.',
    ]);

    $this->actingAs($owner)
        ->get(route('inspection-updates'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('owner-inspection-updates')
            ->has('inspections', 1)
            ->where('inspections.0.inspection_code', 'INS-OWNER-0001')
            ->where('inspections.0.findings', 'Netting is in good condition.')
            ->where('inspections.0.recommendations', 'Continue routine maintenance.'),
        );

    $this->get(route('inspection-management'))->assertForbidden();
});

test('owners cannot create or complete official inspection records', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $inspector = User::factory()->create(['role' => 'Fisheries Inspector']);
    $cage = createOwnerPortalCage($owner, 'FC-INSP-OWNER-003');
    $inspection = FishCageInspection::create([
        'inspection_code' => 'INS-OWNER-0003',
        'fish_cage_id' => $cage->id,
        'assigned_inspector_id' => $inspector->id,
        'scheduled_date' => now()->addDay()->toDateString(),
        'status' => 'Scheduled',
    ]);

    $this->actingAs($owner)
        ->post(route('inspections.store'), [
            'fish_cage_id' => $cage->id,
            'assigned_inspector_id' => $inspector->id,
            'scheduled_date' => now()->addDay()->toDateString(),
        ])
        ->assertForbidden();

    $this->post(route('inspections.complete', $inspection), [
        'findings' => 'Owner cannot write official inspection results.',
    ])->assertForbidden();
});

test('owner announcement page reports empty current-schema data without inventing notices', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);

    $this->actingAs($owner)
        ->get(route('announcements-notifications'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('announcements-notifications')
            ->has('announcements', 0)
            ->has('notifications', 0)
            ->where('notificationsConfigured', false),
        );
});

test('owner submissions stay pending and owners cannot approve them', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);

    $this->actingAs($owner)
        ->post(route('fish-cages.store'), [
            'cage_code' => 'FC-APP-SEC-001',
            'owner_name' => 'A different person',
            'barangay' => 'Baybay',
            'location' => 'Malalag Bay',
            'latitude' => '6.6027',
            'longitude' => '125.4094',
            'cage_type' => 'Floating Rectangular',
            'species' => 'Milkfish',
            'registration_date' => now()->toDateString(),
        ])
        ->assertSessionHas('success');

    $cage = FishCage::query()
        ->where('cage_code', 'FC-APP-SEC-001')
        ->firstOrFail();
    expect($cage->owner_name)->toBe($owner->name)
        ->and($cage->status)->toBe('Pending Verification');

    $this->post(route('fish-cages.approve', $cage), [
        'status' => 'Active',
    ])->assertForbidden();
});

test('non-owners cannot open owner portal pages', function () {
    $staff = User::factory()->create(['role' => 'Fisheries Inspector']);

    $this->actingAs($staff)
        ->get(route('my-fish-cages'))
        ->assertForbidden();
});
