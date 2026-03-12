<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('branch_requests', function (Blueprint $table) {
            $table->uuid('id')->primary();
            
            // Requester (HQ User)
            $table->uuid('requester_id');
            $table->foreign('requester_id')->references('id')->on('users');

            // Business Justification
            $table->string('proposed_name');
            $table->text('geographic_location'); // City, District, House details
            $table->decimal('proposed_budget', 15, 2);
            $table->text('justification');

            // Lifecycle Status
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('branch_requests');
    }
};
