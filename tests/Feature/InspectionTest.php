<?php

use App\Models\FishCage;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('officer can schedule an inspection and inspector can complete it', function () {
    $officer = User::factory()->create(['role' => 'Municipal Fisheries Officer']);
    $inspector = User::factory()->create([
        'role' => 'Fisheries Inspector',
        'assigned_area' => 'Malalag Proper',
    ]);
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $cage = FishCage::create([
        'cage_code' => 'FC-INS-001',
        'owner_user_id' => $owner->id,
        'owner_name' => $owner->name,
        'barangay' => 'Malalag Proper',
        'location' => 'Inspection Bay',
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Active',
    ]);

    $this->actingAs($officer)
        ->post(route('inspections.store'), [
            'fish_cage_id' => $cage->id,
            'assigned_inspector_id' => $inspector->id,
            'scheduled_date' => now()->addDay()->toDateString(),
            'findings' => 'Scheduled for field review.',
        ])
        ->assertSessionHas('success');

    $inspection = $cage->inspections()->firstOrFail();
    expect($inspection->status)->toBe('Scheduled');

    $this->actingAs($inspector)
        ->post(route('inspections.complete', $inspection), [
            'findings' => 'Cages operational.',
            'observations' => 'Minor algae growth observed.',
            'recommendations' => 'Clean netting at the next maintenance interval.',
        ])
        ->assertSessionHas('success');

    expect($inspection->fresh()->status)->toBe('Completed');
    expect($inspection->fresh()->completed_at)->not->toBeNull();
});

test('inspector cannot complete an inspection assigned to another inspector', function () {
    $officer = User::factory()->create(['role' => 'Municipal Fisheries Officer']);
    $assigned = User::factory()->create([
        'role' => 'Fisheries Inspector',
        'assigned_area' => 'Municipal-wide',
    ]);
    $other = User::factory()->create([
        'role' => 'Fisheries Inspector',
        'assigned_area' => 'Municipal-wide',
    ]);
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    $cage = FishCage::create([
        'cage_code' => 'FC-INS-002',
        'owner_user_id' => $owner->id,
        'owner_name' => $owner->name,
        'barangay' => 'Bucana',
        'location' => 'Restricted Assignment Bay',
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Active',
    ]);

    $this->actingAs($officer)
        ->post(route('inspections.store'), [
            'fish_cage_id' => $cage->id,
            'assigned_inspector_id' => $assigned->id,
            'scheduled_date' => now()->addDay()->toDateString(),
        ])
        ->assertSessionHas('success');

    $inspection = $cage->inspections()->firstOrFail();

    $this->actingAs($other)
        ->post(route('inspections.complete', $inspection), [
            'findings' => 'Unauthorized attempt.',
        ])
        ->assertForbidden();
});

test('inspection page exposes database records and is denied to owners', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);

    $this->actingAs($owner)
        ->get(route('inspection-management'))
        ->assertForbidden();

    $inspector = User::factory()->create([
        'role' => 'Fisheries Inspector',
        'assigned_area' => 'Municipal-wide',
    ]);

    $this->actingAs($inspector)
        ->get(route('inspection-management'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('inspection-management')
            ->has('inspections')
            ->has('cages')
            ->has('inspectors'),
        );
});
