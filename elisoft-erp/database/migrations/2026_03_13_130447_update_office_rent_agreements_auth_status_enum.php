<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // For PostgreSQL, we need to alter the enum type or drop and recreate the constraint
        // Since Laravel uses check constraints for enums in Postgres:
        DB::statement('ALTER TABLE office_rent_agreements DROP CONSTRAINT office_rent_agreements_auth_status_check');
        DB::statement("ALTER TABLE office_rent_agreements ADD CONSTRAINT office_rent_agreements_auth_status_check CHECK (auth_status IN ('draft', 'pending_legal', 'active', 'renewed', 'expired', 'rejected', 'terminated'))");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement('ALTER TABLE office_rent_agreements DROP CONSTRAINT office_rent_agreements_auth_status_check');
        DB::statement("ALTER TABLE office_rent_agreements ADD CONSTRAINT office_rent_agreements_auth_status_check CHECK (auth_status IN ('draft', 'pending_legal', 'active', 'renewed', 'expired'))");
    }
};
