<?php

namespace Database\Seeders;

use App\Models\FishCage;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(AbacSeeder::class);

        $admin = User::updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Administrator',
                'password' => 'password',
                'email_verified_at' => now(),
                'role' => 'Administrator',
                'department' => 'Municipal IT',
                'position' => 'System Administrator',
                'assigned_area' => 'Municipal-wide',
                'account_status' => 'Active',
            ],
        );

        $officer = User::updateOrCreate(
            ['email' => 'officer@example.com'],
            ['name' => 'Aira Santos', 'password' => 'password', 'email_verified_at' => now(), 'role' => 'Municipal Fisheries Officer', 'department' => 'Fisheries', 'position' => 'Officer', 'assigned_area' => 'Municipal-wide', 'account_status' => 'Active'],
        );

        $inspector = User::updateOrCreate(
            ['email' => 'inspector@example.com'],
            ['name' => 'Marco Reyes', 'password' => 'password', 'email_verified_at' => now(), 'role' => 'Fisheries Inspector', 'department' => 'Fisheries', 'position' => 'Inspector', 'assigned_area' => 'Malalag Proper / Bucana', 'account_status' => 'Active'],
        );

        $owner = User::updateOrCreate(
            ['email' => 'owner@example.com'],
            ['name' => 'Juan Dela Cruz', 'password' => 'password', 'email_verified_at' => now(), 'role' => 'Fish Cage Owner', 'department' => 'External', 'position' => 'Owner', 'assigned_area' => 'Malalag Proper', 'account_status' => 'Active'],
        );

        FishCage::updateOrCreate(
            ['cage_code' => 'FC-2026-0248'],
            ['owner_user_id' => $owner->id, 'owner_name' => $owner->name, 'contact' => '0917 000 1001', 'barangay' => 'Malalag Proper', 'location' => 'Malalag Bay Zone A', 'latitude' => 6.5948, 'longitude' => 125.4026, 'cage_type' => 'Floating Rectangular', 'species' => 'Milkfish', 'dimensions' => '10m x 10m x 5m', 'registration_date' => '2026-12-02', 'status' => 'Active'],
        );
    }
}
