<?php

use App\Models\FishSpecies;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('administrator can manage species and prevent duplicates', function () {
    $admin = User::factory()->create(['role' => 'Administrator']);

    $this->actingAs($admin)
        ->get(route('fish-species'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('fish-species')
            ->has('species', 3)
            ->where('species.0.name', 'Grouper'),
        );

    $this->post(route('fish-species.store'), ['name' => 'Snapper'])
        ->assertSessionHas('success');

    $this->assertDatabaseHas('fish_species', [
        'name' => 'Snapper',
        'normalized_name' => 'snapper',
        'is_active' => true,
    ]);

    $this->get(route('fish-cage-registry'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('speciesOptions', ['Grouper', 'Milkfish', 'Snapper', 'Trevally']),
        );

    $this->from(route('fish-species'))
        ->post(route('fish-species.store'), ['name' => 'snapper'])
        ->assertSessionHasErrors('name');

    $snapper = FishSpecies::query()->where('name', 'Snapper')->firstOrFail();
    $this->patch(route('fish-species.update', $snapper), [
        'name' => 'Snapper',
        'is_active' => false,
    ])->assertSessionHas('success');

    expect($snapper->fresh()->is_active)->toBeFalse();
});

test('active catalog species are passed to owner application forms', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);
    FishSpecies::query()->create([
        'name' => 'Snapper',
        'normalized_name' => 'snapper',
        'is_active' => true,
    ]);
    FishSpecies::query()
        ->where('name', 'Trevally')
        ->update(['is_active' => false]);

    $this->actingAs($owner)
        ->get(route('my-applications'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('my-applications')
            ->where('speciesOptions', ['Grouper', 'Milkfish', 'Snapper']),
        );
});

test('only administrators can access or modify the species catalog', function () {
    $owner = User::factory()->create(['role' => 'Fish Cage Owner']);

    $this->actingAs($owner)
        ->get(route('fish-species'))
        ->assertForbidden();

    $this->post(route('fish-species.store'), ['name' => 'Snapper'])
        ->assertForbidden();

    expect(FishSpecies::query()->where('name', 'Snapper')->exists())->toBeFalse();
});
