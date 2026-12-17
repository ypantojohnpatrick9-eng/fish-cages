<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $name = 'Officer Owner Account Provisioning Policy';

        if (DB::table('abac_policies')->where('name', $name)->exists()) {
            return;
        }

        DB::table('abac_policies')->insert([
            'name' => $name,
            'description' => 'Permit municipal fisheries officers to create fish cage owner accounts.',
            'effect' => 'Permit',
            'enabled' => true,
            'conditions' => json_encode([
                'roles' => ['Municipal Fisheries Officer'],
                'actions' => ['view_owner_accounts', 'create_owner_account'],
            ], JSON_THROW_ON_ERROR),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        // Keep provisioning access while rolling back unrelated schema changes.
    }
};
