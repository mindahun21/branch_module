<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // PostgreSQL requires dropping and recreating the enum constraint
        DB::statement("ALTER TABLE office_rent_agreements DROP CONSTRAINT IF EXISTS office_rent_agreements_auth_status_check");
        DB::statement("ALTER TABLE office_rent_agreements ALTER COLUMN auth_status TYPE VARCHAR(20)");
        DB::statement("ALTER TABLE office_rent_agreements ADD CONSTRAINT office_rent_agreements_auth_status_check CHECK (auth_status IN ('draft', 'pending_legal', 'scheduled', 'active', 'renewed', 'expired', 'rejected', 'terminated'))");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE office_rent_agreements DROP CONSTRAINT IF EXISTS office_rent_agreements_auth_status_check");
        DB::statement("ALTER TABLE office_rent_agreements ADD CONSTRAINT office_rent_agreements_auth_status_check CHECK (auth_status IN ('draft', 'pending_legal', 'active', 'renewed', 'expired', 'rejected', 'terminated'))");
    }
};
