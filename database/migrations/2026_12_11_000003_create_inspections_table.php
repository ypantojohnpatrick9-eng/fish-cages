<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fish_cage_inspections', function (Blueprint $table) {
            $table->id();
            $table->string('inspection_code')->unique();
            $table->foreignId('fish_cage_id')->constrained()->cascadeOnDelete();
            $table->foreignId('assigned_inspector_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('completed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->date('scheduled_date');
            $table->timestamp('completed_at')->nullable();
            $table->string('status')->default('Scheduled');
            $table->text('findings')->nullable();
            $table->text('observations')->nullable();
            $table->text('recommendations')->nullable();
            $table->timestamps();

            $table->index(['fish_cage_id', 'scheduled_date']);
            $table->index(['assigned_inspector_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fish_cage_inspections');
    }
};
