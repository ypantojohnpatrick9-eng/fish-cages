<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('public account registration is disabled', function () {
    $this->get('/register')->assertNotFound();
    $this->post('/register', [])->assertNotFound();
});

test('municipal officers can create active owner accounts without email verification', function () {
    $officer = User::factory()->create([
        'role' => 'Municipal Fisheries Officer',
        'assigned_area' => 'Municipal-wide',
    ]);

    $this->actingAs($officer)
        ->get(route('owner-accounts'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('owner-accounts')
            ->has('accounts'),
        );

    $this->post(route('owner-accounts.store'), [
        'name' => 'New Cage Owner',
        'email' => 'new-owner@example.com',
        'password' => 'owner-password',
        'password_confirmation' => 'owner-password',
    ])->assertSessionHas('success');

    $owner = User::where('email', 'new-owner@example.com')->firstOrFail();
    expect($owner->role)->toBe('Fish Cage Owner')
        ->and($owner->account_status)->toBe('Active')
        ->and($owner->email_verified_at)->not->toBeNull();

    $this->assertDatabaseHas('administrative_activity_logs', [
        'actor_user_id' => $officer->id,
        'subject_user_id' => $owner->id,
        'action' => 'Owner account created',
    ]);
});

test('municipal officers cannot access full user administration', function () {
    $officer = User::factory()->create([
        'role' => 'Municipal Fisheries Officer',
        'assigned_area' => 'Municipal-wide',
    ]);

    $this->actingAs($officer)
        ->get(route('user-management'))
        ->assertForbidden();

    $this->post(route('users.store'), [
        'name' => 'Attempted Administrator',
        'email' => 'attempted-admin@example.com',
        'password' => 'owner-password',
        'role' => 'Administrator',
        'account_status' => 'Active',
    ])->assertForbidden();
});
