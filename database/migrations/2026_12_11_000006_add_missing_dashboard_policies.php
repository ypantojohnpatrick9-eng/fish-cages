<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $policies = [
            [
                'name' => 'Administrator Full Access Policy',
                'description' => 'Permit administrators to manage the application and protected resources.',
                'effect' => 'Permit',
                'conditions' => ['roles' => ['Administrator']],
            ],
            [
                'name' => 'Officer Administrative View Policy',
                'description' => 'Permit fisheries officers to view operational and reporting pages.',
                'effect' => 'Permit',
                'conditions' => [
                    'roles' => ['Municipal Fisheries Officer'],
                    'actions' => ['view_dashboard', 'view_monitoring', 'view_inspections', 'view_reports', 'manage_fish_cages'],
                ],
            ],
            [
                'name' => 'Inspector Operational View Policy',
                'description' => 'Permit inspectors to view operational pages and inspections.',
                'effect' => 'Permit',
                'conditions' => [
                    'roles' => ['Fisheries Inspector'],
                    'actions' => ['view_dashboard', 'view_monitoring', 'view_inspections'],
                ],
            ],
            [
                'name' => 'Owner Dashboard Policy',
                'description' => 'Permit fish cage owners to view their dashboard.',
                'effect' => 'Permit',
                'conditions' => [
                    'roles' => ['Fish Cage Owner'],
                    'actions' => ['view_dashboard'],
                ],
            ],
        ];

        foreach ($policies as $policy) {
            $exists = DB::table('abac_policies')->where('name', $policy['name'])->exists();

            if (! $exists) {
                DB::table('abac_policies')->insert([
                    ...$policy,
                    'enabled' => true,
                    'conditions' => json_encode($policy['conditions'], JSON_THROW_ON_ERROR),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        // Keep these access policies to avoid locking users out on rollback.
    }
};
