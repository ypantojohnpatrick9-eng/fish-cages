<?php

use App\Models\FishCage;
use App\Models\FishCageDocument;
use App\Models\FishCageRegistrationDecision;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('a submitted fish cage is persisted and displayed on the map', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);

    $this->actingAs($owner)
        ->post(route('fish-cages.store'), [
            'cage_code' => 'FC-2026-1001',
            'owner_name' => $owner->name,
            'contact' => '09170001001',
            'barangay' => 'Malalag Proper',
            'latitude' => '6.5948',
            'longitude' => '125.4026',
            'cage_type' => 'Floating Rectangular',
            'species' => 'Milkfish',
            'dimensions' => '10m x 10m x 5m',
            'registration_date' => now()->toDateString(),
        ])
        ->assertSessionHas('success');

    $this->assertDatabaseHas('fish_cages', [
        'cage_code' => 'FC-2026-1001',
        'owner_user_id' => $owner->id,
        'status' => 'Pending Verification',
        'location' => 'Malalag Proper',
        'species' => 'Milkfish',
    ]);

    $this->get(route('fish-cage-map'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('fish-cage-map')
            ->has('cages', 1)
            ->where('cages.0.cage_code', 'FC-2026-1001'),
        );
});

test('registration saves a validated custom species and uses barangay for legacy location', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);

    $this->actingAs($owner)
        ->post(route('fish-cages.store'), [
            'cage_code' => 'FC-CUSTOM-SPECIES-001',
            'owner_name' => $owner->name,
            'barangay' => 'Baybay',
            'latitude' => '6.5948',
            'longitude' => '125.4026',
            'cage_type' => 'Floating Rectangular',
            'species' => '__other__',
            'custom_species' => '  Barramundi  ',
            'registration_date' => now()->toDateString(),
        ])
        ->assertSessionHas('success');

    $this->assertDatabaseHas('fish_cages', [
        'cage_code' => 'FC-CUSTOM-SPECIES-001',
        'species' => 'Barramundi',
        'location' => 'Baybay',
        'latitude' => 6.5948,
        'longitude' => 125.4026,
    ]);
});

test('registration rejects species outside the active list and duplicate custom species', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $payload = [
        'cage_code' => 'FC-INVALID-SPECIES-001',
        'owner_name' => $owner->name,
        'barangay' => 'Baybay',
        'latitude' => '6.5948',
        'longitude' => '125.4026',
        'cage_type' => 'Floating Rectangular',
        'species' => 'Unlisted species',
        'registration_date' => now()->toDateString(),
    ];

    $this->actingAs($owner)
        ->from(route('my-applications'))
        ->post(route('fish-cages.store'), $payload)
        ->assertSessionHasErrors('species');

    $payload['cage_code'] = 'FC-INVALID-SPECIES-002';
    $payload['species'] = '__other__';
    $payload['custom_species'] = 'milkfish';

    $this->post(route('fish-cages.store'), $payload)
        ->assertSessionHasErrors('custom_species');

    expect(FishCage::query()->whereIn('cage_code', [
        'FC-INVALID-SPECIES-001',
        'FC-INVALID-SPECIES-002',
    ])->exists())->toBeFalse();
});

test('existing species values and legacy location are preserved when editing a record', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $cage = FishCage::create([
        'cage_code' => 'FC-LEGACY-SPECIES-001',
        'owner_user_id' => $owner->id,
        'owner_name' => $owner->name,
        'barangay' => 'Baybay',
        'location' => 'Historic Bay Site',
        'latitude' => 6.5948,
        'longitude' => 125.4026,
        'cage_type' => 'Floating Rectangular',
        'species' => 'Legacy Local Species',
        'registration_date' => now()->toDateString(),
        'status' => 'Correction Requested',
    ]);

    $this->actingAs($owner)
        ->patch(route('fish-cages.update', $cage), [
            'species' => '__other__',
            'custom_species' => 'Legacy Local Species',
        ])
        ->assertSessionHas('success');

    expect($cage->fresh()->species)->toBe('Legacy Local Species')
        ->and($cage->fresh()->location)->toBe('Historic Bay Site');
});

test('map includes the complete cage details and supporting record history', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $staff = User::factory()->create(['role' => 'Municipal Fisheries Officer']);
    $cage = FishCage::create([
        'cage_code' => 'FC-MAP-DETAILS-001',
        'owner_user_id' => $owner->id,
        'owner_name' => $owner->name,
        'contact' => '09170001001',
        'barangay' => 'Baybay',
        'location' => 'Malalag Bay',
        'latitude' => 6.6027,
        'longitude' => 125.4094,
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'dimensions' => '10m x 10m x 5m',
        'registration_date' => now()->toDateString(),
        'status' => 'Active',
    ]);

    FishCageRegistrationDecision::create([
        'fish_cage_id' => $cage->id,
        'actor_user_id' => $staff->id,
        'previous_status' => 'Pending Verification',
        'status' => 'Active',
        'notes' => 'Verified by authorized staff.',
    ]);
    FishCageDocument::create([
        'fish_cage_id' => $cage->id,
        'uploaded_by' => $owner->id,
        'original_name' => 'permit.pdf',
        'stored_path' => 'fish-cage-documents/permit.pdf',
        'mime_type' => 'application/pdf',
        'size' => 2048,
    ]);

    $this->actingAs($owner)
        ->get(route('fish-cage-map'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('fish-cage-map')
            ->where('cages.0.contact', '09170001001')
            ->where('cages.0.dimensions', '10m x 10m x 5m')
            ->has('cages.0.documents', 1)
            ->where('cages.0.documents.0.original_name', 'permit.pdf')
            ->has('cages.0.registration_decisions', 1)
            ->where('cages.0.registration_decisions.0.actor.name', $staff->name)
            ->where('cages.0.registration_decisions.0.notes', 'Verified by authorized staff.'),
        );
});

test('administrator sees existing and newly added cage coordinates on the map', function () {
    $admin = User::factory()->create(['role' => 'Administrator']);
    $existingOwner = User::factory()->create(['role' => 'Fish Cage Owner']);

    FishCage::create([
        'cage_code' => 'FC-EXISTING-001',
        'owner_user_id' => $existingOwner->id,
        'owner_name' => $existingOwner->name,
        'barangay' => 'Malalag Proper',
        'location' => 'Existing Bay',
        'latitude' => 6.5948,
        'longitude' => 125.4026,
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Active',
    ]);

    $this->actingAs($admin)
        ->post(route('fish-cages.store'), [
            'cage_code' => 'FC-ADMIN-001',
            'owner_name' => 'Registered Owner',
            'barangay' => 'Malalag Proper',
            'location' => 'New Bay',
            'latitude' => '6.6012345',
            'longitude' => '125.4123456',
            'cage_type' => 'Floating Rectangular',
            'species' => 'Milkfish',
            'registration_date' => now()->toDateString(),
        ])
        ->assertSessionHas('success');

    $this->get(route('fish-cage-map'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('fish-cage-map')
            ->has('cages', 2)
            ->where('cages.0.cage_code', 'FC-ADMIN-001')
            ->where('cages.0.latitude', '6.6012345')
            ->where('cages.0.longitude', '125.4123456')
            ->where('cages.1.cage_code', 'FC-EXISTING-001'),
        );
});

test('fish cage registration requires map coordinates', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);

    $this->actingAs($owner)
        ->from(route('fish-cage-registry'))
        ->post(route('fish-cages.store'), [
            'cage_code' => 'FC-2026-1002',
            'owner_name' => $owner->name,
            'barangay' => 'Malalag Proper',
            'location' => 'Test Bay',
            'cage_type' => 'Floating Rectangular',
            'species' => 'Milkfish',
            'registration_date' => now()->toDateString(),
        ])
        ->assertSessionHasErrors(['latitude', 'longitude']);

    expect(FishCage::query()->where('cage_code', 'FC-2026-1002')->exists())->toBeFalse();
});

test('staff can request corrections and owner can resubmit the cage', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $officer = User::factory()->create(['role' => 'Municipal Fisheries Officer']);
    $cage = FishCage::create([
        'cage_code' => 'FC-2026-1003',
        'owner_user_id' => $owner->id,
        'owner_name' => $owner->name,
        'barangay' => 'Malalag Proper',
        'location' => 'Test Bay',
        'latitude' => 6.5948,
        'longitude' => 125.4026,
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Pending Verification',
    ]);

    $this->actingAs($officer)
        ->post(route('fish-cages.approve', $cage), [
            'status' => 'Correction Requested',
            'notes' => 'Please update the coordinates.',
        ])
        ->assertSessionHas('success');

    expect($cage->fresh()->status)->toBe('Correction Requested');
    expect(FishCageRegistrationDecision::where('fish_cage_id', $cage->id)->latest()->first()->notes)
        ->toBe('Please update the coordinates.');

    $this->actingAs($owner)
        ->patch(route('fish-cages.update', $cage), [
            'owner_name' => $owner->name,
            'barangay' => 'Malalag Proper',
            'location' => 'Corrected Bay',
            'latitude' => '6.5950',
            'longitude' => '125.4030',
            'cage_type' => 'Floating Rectangular',
            'species' => 'Milkfish',
        ])
        ->assertSessionHas('success');

    expect($cage->fresh()->status)->toBe('Pending Verification');
});

test('approved cages cannot be edited by their owner', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $cage = FishCage::create([
        'cage_code' => 'FC-2026-1004',
        'owner_user_id' => $owner->id,
        'owner_name' => $owner->name,
        'barangay' => 'Malalag Proper',
        'location' => 'Test Bay',
        'latitude' => 6.5948,
        'longitude' => 125.4026,
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Active',
    ]);

    $this->actingAs($owner)
        ->patch(route('fish-cages.update', $cage), [
            'location' => 'Unauthorized Edit',
        ])
        ->assertForbidden();
});

test('owner can submit private supporting documents', function () {
    Storage::fake('local');
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);

    $this->actingAs($owner)
        ->post(route('fish-cages.store'), [
            'cage_code' => 'FC-2026-1005',
            'owner_name' => $owner->name,
            'contact' => '09170001005',
            'barangay' => 'Malalag Proper',
            'location' => 'Documented Bay',
            'latitude' => '6.5948',
            'longitude' => '125.4026',
            'cage_type' => 'Floating Rectangular',
            'species' => 'Milkfish',
            'registration_date' => now()->toDateString(),
            'supporting_documents' => [
                UploadedFile::fake()->create('permit.pdf', 100, 'application/pdf'),
            ],
        ])
        ->assertSessionHas('success');

    $cage = FishCage::where('cage_code', 'FC-2026-1005')->firstOrFail();
    expect($cage->documents)->toHaveCount(1);
    expect($cage->documents->first()->original_name)->toBe('permit.pdf');
    Storage::disk('local')->assertExists($cage->documents->first()->stored_path);
});

test('map omits records with missing coordinates and reports the count', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    FishCage::create([
        'cage_code' => 'FC-MAP-001',
        'owner_user_id' => $owner->id,
        'owner_name' => $owner->name,
        'barangay' => 'Malalag Proper',
        'location' => 'Missing Coordinates',
        'latitude' => null,
        'longitude' => null,
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Pending Verification',
    ]);

    $this->actingAs($owner)
        ->get(route('fish-cage-map'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('fish-cage-map')
            ->has('cages', 0)
            ->where('missingCoordinates', 1),
        );
});
