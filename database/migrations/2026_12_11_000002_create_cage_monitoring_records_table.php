<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fish_cage_monitoring_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fish_cage_id')->constrained()->cascadeOnDelete();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->date('monitoring_date');
            $table->string('fish_species');
            $table->unsignedBigInteger('estimated_population')->nullable();
            $table->string('fish_condition');
            $table->text('water_condition')->nullable();
            $table->text('feed_information')->nullable();
            $table->text('mortality_observations')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();

            $table->index(['fish_cage_id', 'monitoring_date']);
            $table->index('recorded_by');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fish_cage_monitoring_records');
    }
};
