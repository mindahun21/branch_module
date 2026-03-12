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
        Schema::create('agreement_renewals', function (Blueprint $table) {
            $table->uuid('id')->primary();
            
            $table->foreignUuid('original_agreement_id')->constrained('office_rent_agreements');

            $table->foreignUuid('renewal_agreement_id')->constrained('office_rent_agreements');

            $table->enum('renewal_type', ['Standard Renewal', 'Amendment']);
            $table->decimal('rent_change_percentage', 5, 2)->nullable();
            
            $table->foreignUuid('approved_by_id')->constrained('users');

            $table->text('notes')->nullable();
            $table->date('renewal_date');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('agreement_renewals');
    }
};
