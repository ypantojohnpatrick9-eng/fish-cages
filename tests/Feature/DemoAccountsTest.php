<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;

test('database seeder creates verified demonstration accounts', function () {
    $this->seed(DatabaseSeeder::class);

    expect(
        User::query()
            ->whereIn('email', [
                'admin@example.com',
                'officer@example.com',
                'inspector@example.com',
                'owner@example.com',
            ])
            ->whereNull('email_verified_at')
            ->count(),
    )->toBe(0);
});

test('a seeded demonstration account can log in and reach the dashboard', function () {
    $this->seed(DatabaseSeeder::class);

    $this->post(route('login.store'), [
        'email' => 'admin@example.com',
        'password' => 'password',
    ])->assertRedirect(route('dashboard', absolute: false));

    $this->assertAuthenticated();
});
