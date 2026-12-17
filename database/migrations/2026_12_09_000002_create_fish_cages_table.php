<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fish_cages', function (Blueprint $table) {
            $table->id();
            $table->string('cage_code')->unique();
            $table->foreignId('owner_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('owner_name');
            $table->string('contact')->nullable();
            $table->string('barangay');
            $table->string('location');
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('cage_type');
            $table->string('species');
            $table->string('dimensions')->nullable();
            $table->date('registration_date');
            $table->string('status')->default('Pending Verification');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fish_cages');
    }
};
