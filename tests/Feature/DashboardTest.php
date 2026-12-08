<?php

use App\Models\User;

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

test('authenticated users can visit the ml detection prototype', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('ml-detection'));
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
