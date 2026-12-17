<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $policies = [
            [
                'name' => 'Owner Registration Policy',
                'description' => 'Permit fish cage owners to submit and view their permitted registration pages.',
                'effect' => 'Permit',
                'conditions' => [
                    'roles' => ['Fish Cage Owner'],
                    'actions' => ['create', 'view_registry', 'view_map'],
                ],
            ],
            [
                'name' => 'Inspector Registration Page Policy',
                'description' => 'Permit inspectors to view the registration and map pages within their scope.',
                'effect' => 'Permit',
                'conditions' => [
                    'roles' => ['Fisheries Inspector'],
                    'actions' => ['view_registry', 'view_map'],
                ],
            ],
        ];

        foreach ($policies as $policy) {
            if (DB::table('abac_policies')->where('name', $policy['name'])->exists()) {
                continue;
            }

            DB::table('abac_policies')->insert([
                ...$policy,
                'enabled' => true,
                'conditions' => json_encode($policy['conditions'], JSON_THROW_ON_ERROR),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        // Keep these access policies to avoid locking users out on rollback.
    }
};
