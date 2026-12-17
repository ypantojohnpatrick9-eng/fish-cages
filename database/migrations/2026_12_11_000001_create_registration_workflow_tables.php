<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fish_cage_registration_decisions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fish_cage_id')->constrained()->cascadeOnDelete();
            $table->foreignId('actor_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('previous_status')->nullable();
            $table->string('status');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['fish_cage_id', 'created_at']);
        });

        Schema::create('fish_cage_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fish_cage_id')->constrained()->cascadeOnDelete();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('original_name');
            $table->string('stored_path');
            $table->string('mime_type', 100);
            $table->unsignedInteger('size');
            $table->timestamps();

            $table->index(['fish_cage_id', 'created_at']);
        });

        Schema::table('fish_cages', function (Blueprint $table) {
            $table->index('owner_user_id');
            $table->index('barangay');
            $table->index('status');
            $table->index('registration_date');
        });
    }

    public function down(): void
    {
        Schema::table('fish_cages', function (Blueprint $table) {
            $table->dropIndex(['owner_user_id']);
            $table->dropIndex(['barangay']);
            $table->dropIndex(['status']);
            $table->dropIndex(['registration_date']);
        });

        Schema::dropIfExists('fish_cage_documents');
        Schema::dropIfExists('fish_cage_registration_decisions');
    }
};
