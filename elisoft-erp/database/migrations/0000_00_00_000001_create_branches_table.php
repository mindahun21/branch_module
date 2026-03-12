<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * This migration MUST run before create_users_table
     * because users.branch_id references branches.id.
     * Filename is prefixed to ensure correct order.
     */
    public function up(): void
    {
        Schema::create('branches', function (Blueprint $table) {
            $table->uuid('id')->primary();

            // Origin: links back to the branch request that created this branch
            $table->uuid('request_id')->nullable();

            // Identity
            $table->string('official_name');
            $table->string('branch_code', 20)->unique();  // e.g. BR-AAA-001

            // Location (Ethiopian context)
            $table->string('city', 100);
            $table->string('sub_city', 100)->nullable();
            $table->string('woreda', 50)->nullable();
            $table->string('contact_phone', 20)->nullable();

            // Status
            $table->boolean('is_active')->default(true);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('branches');
    }
};
