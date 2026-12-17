<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $policies = DB::table('abac_policies')
            ->where('name', 'Account Status Policy')
            ->get(['id', 'conditions']);

        foreach ($policies as $policy) {
            $conditions = is_array($policy->conditions)
                ? $policy->conditions
                : json_decode((string) $policy->conditions, true);

            $conditions = is_array($conditions) ? $conditions : [];
            $conditions['account_status'] = 'Disabled';

            DB::table('abac_policies')
                ->where('id', $policy->id)
                ->update([
                    'conditions' => json_encode($conditions, JSON_THROW_ON_ERROR),
                    'updated_at' => now(),
                ]);
        }
    }

    public function down(): void
    {
        // Keep the correction to avoid restoring a blanket deny policy.
    }
};
