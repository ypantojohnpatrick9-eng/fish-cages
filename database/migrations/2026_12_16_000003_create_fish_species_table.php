<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fish_species', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('normalized_name', 100)->unique();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        $now = now();
        $species = ['Milkfish', 'Grouper', 'Trevally'];

        DB::table('fish_species')->insert(array_map(
            fn (string $name) => [
                'name' => $name,
                'normalized_name' => Str::lower($name),
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            $species,
        ));
    }

    public function down(): void
    {
        Schema::dropIfExists('fish_species');
    }
};
