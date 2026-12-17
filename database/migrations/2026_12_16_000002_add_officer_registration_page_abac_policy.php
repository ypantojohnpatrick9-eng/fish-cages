<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $name = 'Officer Registration Page Policy';

        if (DB::table('abac_policies')->where('name', $name)->exists()) {
            return;
        }

        DB::table('abac_policies')->insert([
            'name' => $name,
            'description' => 'Permit municipal fisheries officers to view the registration and map pages.',
            'effect' => 'Permit',
            'enabled' => true,
            'conditions' => json_encode([
                'roles' => ['Municipal Fisheries Officer'],
                'actions' => ['view_registry', 'view_map'],
            ], JSON_THROW_ON_ERROR),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        // Keep this access policy to avoid locking users out on rollback.
    }
};
