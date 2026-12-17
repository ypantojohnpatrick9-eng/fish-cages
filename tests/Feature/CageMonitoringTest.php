<?php

use App\Models\FishCage;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('owner can create and view a monitoring record for an owned cage', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $cage = FishCage::create([
        'cage_code' => 'FC-MON-001',
        'owner_user_id' => $owner->id,
        'owner_name' => $owner->name,
        'barangay' => 'Malalag Proper',
        'location' => 'Monitoring Bay',
        'latitude' => 6.5948,
        'longitude' => 125.4026,
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Active',
    ]);

    $this->actingAs($owner)
        ->post(route('cage-monitoring.store'), [
            'fish_cage_id' => $cage->id,
            'monitoring_date' => now()->toDateString(),
            'fish_species' => 'Milkfish',
            'estimated_population' => 1250,
            'fish_condition' => 'Healthy',
            'water_condition' => 'Clear water',
            'feed_information' => 'Commercial feed',
            'mortality_observations' => 'No unusual mortality observed.',
            'remarks' => 'Routine prototype monitoring record.',
        ])
        ->assertSessionHas('success');

    $this->get(route('cage-monitoring'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('cage-monitoring')
            ->has('records', 1)
            ->where('records.0.estimated_population', 1250)
            ->where('records.0.recorded_by', $owner->name),
        );
});

test('owner cannot create monitoring for another owners cage', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $otherOwner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $cage = FishCage::create([
        'cage_code' => 'FC-MON-002',
        'owner_user_id' => $otherOwner->id,
        'owner_name' => $otherOwner->name,
        'barangay' => 'Pitu',
        'location' => 'Other Bay',
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Active',
    ]);

    $this->actingAs($owner)
        ->post(route('cage-monitoring.store'), [
            'fish_cage_id' => $cage->id,
            'monitoring_date' => now()->toDateString(),
            'fish_species' => 'Milkfish',
            'fish_condition' => 'Healthy',
        ])
        ->assertForbidden();
});

test('monitoring update validates fields and persists changes', function () {
    $officer = User::factory()->create(['role' => 'Municipal Fisheries Officer']);
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $cage = FishCage::create([
        'cage_code' => 'FC-MON-003',
        'owner_user_id' => $owner->id,
        'owner_name' => $owner->name,
        'barangay' => 'Bucana',
        'location' => 'Officer Monitoring Bay',
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Active',
    ]);

    $createResponse = $this->actingAs($officer)
        ->post(route('cage-monitoring.store'), [
            'fish_cage_id' => $cage->id,
            'monitoring_date' => now()->toDateString(),
            'fish_species' => 'Milkfish',
            'fish_condition' => 'Fair',
            'remarks' => 'Initial record',
        ]);
    $createResponse->assertSessionHas('success');

    $record = $cage->monitoringRecords()->firstOrFail();

    $this->actingAs($officer)
        ->patch(route('cage-monitoring.update', $record), [
            'monitoring_date' => now()->toDateString(),
            'fish_species' => 'Milkfish',
            'estimated_population' => 980,
            'fish_condition' => 'Poor',
            'remarks' => 'Updated by fisheries officer.',
        ])
        ->assertSessionHas('success');

    expect($record->fresh()->fish_condition)->toBe('Poor');
    expect($record->fresh()->estimated_population)->toBe(980);
});
