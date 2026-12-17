<?php

use App\Models\FishCage;
use App\Models\FishCageInspection;
use App\Models\FishCageMonitoringRecord;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('administrator can create a user and administrative activity is recorded', function () {
    $administrator = User::factory()->create(['role' => 'Administrator']);

    $this->actingAs($administrator)
        ->post(route('users.store'), [
            'name' => 'Phase Six Inspector',
            'email' => 'phase-six-inspector@example.com',
            'password' => 'secure-password',
            'role' => 'Fisheries Inspector',
            'department' => 'Fisheries',
            'position' => 'Inspector',
            'assigned_area' => 'Malalag Proper',
            'account_status' => 'Active',
        ])
        ->assertSessionHas('success');

    $this->assertDatabaseHas('users', [
        'email' => 'phase-six-inspector@example.com',
        'role' => 'Fisheries Inspector',
    ]);
    expect(User::where('email', 'phase-six-inspector@example.com')->first()->email_verified_at)
        ->not->toBeNull();
    $this->assertDatabaseHas('administrative_activity_logs', [
        'actor_user_id' => $administrator->id,
        'action' => 'User created',
    ]);
});

test('user cannot change their own role or account status', function () {
    $administrator = User::factory()->create([
        'role' => 'Administrator',
        'account_status' => 'Active',
    ]);

    $this->actingAs($administrator)
        ->patch(route('users.attributes.update', $administrator), [
            'role' => 'Fish Cage Owner',
            'department' => $administrator->department,
            'position' => $administrator->position,
            'assigned_area' => $administrator->assigned_area,
            'account_status' => 'Disabled',
        ])
        ->assertForbidden();
});

test('officer report uses database cage records and filters', function () {
    $officer = User::factory()->create([
        'role' => 'Municipal Fisheries Officer',
        'assigned_area' => 'Municipal-wide',
    ]);
    FishCage::create([
        'cage_code' => 'FC-REPORT-001',
        'owner_name' => 'Report Owner',
        'barangay' => 'Malalag Proper',
        'location' => 'Report Bay',
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Active',
    ]);

    $this->actingAs($officer)
        ->get(route('reports', ['status' => 'Active']))
        ->assertInertia(fn (Assert $page) => $page
            ->component('reports')
            ->where('summary.inventory', 1)
            ->where('rows.0.id', 'FC-REPORT-001')
            ->has('rows', 1),
        );
});

test('inspection and monitoring report types return and export their own records', function () {
    $officer = User::factory()->create([
        'role' => 'Municipal Fisheries Officer',
        'assigned_area' => 'Municipal-wide',
    ]);
    $inspector = User::factory()->create(['role' => 'Fisheries Inspector']);
    $cage = FishCage::create([
        'cage_code' => 'FC-REPORT-002',
        'owner_name' => 'Specialized Report Owner',
        'barangay' => 'Poblacion',
        'location' => 'Report Bay',
        'cage_type' => 'Floating Rectangular',
        'species' => 'Milkfish',
        'registration_date' => now()->toDateString(),
        'status' => 'Active',
    ]);
    FishCageInspection::create([
        'inspection_code' => 'INS-REPORT-001',
        'fish_cage_id' => $cage->id,
        'assigned_inspector_id' => $inspector->id,
        'scheduled_date' => now()->toDateString(),
        'status' => 'Completed',
        'findings' => 'No issues found',
    ]);
    FishCageMonitoringRecord::create([
        'fish_cage_id' => $cage->id,
        'monitoring_date' => now()->toDateString(),
        'fish_species' => 'Milkfish',
        'estimated_population' => 1200,
        'fish_condition' => 'Healthy',
        'water_condition' => 'Clear',
    ]);

    $this->actingAs($officer)
        ->get(route('reports', ['type' => 'Inspection Reports', 'status' => 'Completed']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.type', 'Inspection Reports')
            ->where('summary.inventory', 1)
            ->where('rows.0.inspection_code', 'INS-REPORT-001')
            ->where('rows.0.findings', 'No issues found')
            ->where('columns.1.label', 'Inspection ID')
            ->has('rows', 1),
        );

    $this->get(route('reports', ['type' => 'Monitoring Reports']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.type', 'Monitoring Reports')
            ->where('rows.0.species', 'Milkfish')
            ->where('rows.0.population', 1200)
            ->where('rows.0.water_condition', 'Clear')
            ->where('columns.4.label', 'Species')
            ->has('rows', 1),
        );

    $export = $this->get(route('reports.export', ['type' => 'Monitoring Reports']));
    $export->assertOk();
    expect($export->streamedContent())
        ->toContain('Estimated Population')
        ->toContain('Milkfish')
        ->toContain('1200')
        ->toContain('Clear');
});
