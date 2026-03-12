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
        Schema::create('office_rent_agreements', function (Blueprint $table) {
            $table->uuid('id')->primary();
            
            $table->foreignUuid('branch_id')->constrained('branches');

            $table->foreignUuid('landlord_id')->constrained('landlords');

            $table->string('agreement_id_code', 50);
            $table->decimal('monthly_rent', 15, 2);
            $table->enum('payment_cycle', ['Monthly', 'Quarterly', 'Bi-Annually', 'Annually']);
            $table->date('start_date');
            $table->date('end_date');
            
            $table->enum('auth_status', ['draft', 'pending_legal', 'active', 'renewed', 'expired'])->default('draft');
            
            $table->foreignUuid('legal_auth_by')->nullable()->constrained('users');

            $table->string('scanned_copy_path')->nullable();
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('office_rent_agreements');
    }
};
