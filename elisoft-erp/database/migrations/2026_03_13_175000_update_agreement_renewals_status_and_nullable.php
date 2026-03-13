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
        Schema::table('agreement_renewals', function (Blueprint $table) {
            $table->decimal('rent_change_percentage', 12, 2)->change();
            $table->uuid('approved_by_id')->nullable()->change();
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('agreement_renewals', function (Blueprint $table) {
            $table->dropColumn('status');
            $table->uuid('approved_by_id')->nullable(false)->change();
            $table->decimal('rent_change_percentage', 5, 2)->change();
        });
    }
};
