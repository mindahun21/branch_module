<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * The default `morphs()` creates `notifiable_id` as BIGINT.
     * Our User model uses UUIDs, so we must change the column to VARCHAR/uuid.
     */
    public function up(): void
    {
        // Drop the existing morph index first (PostgreSQL requires this before altering columns)
        Schema::table('notifications', function (Blueprint $table) {
            $table->dropIndex(['notifiable_type', 'notifiable_id']);
        });

        // Alter the column type from bigint to varchar (uuid-compatible)
        DB::statement('ALTER TABLE notifications ALTER COLUMN notifiable_id TYPE VARCHAR(255) USING notifiable_id::VARCHAR');

        // Re-add the index for the morph relationship
        Schema::table('notifications', function (Blueprint $table) {
            $table->index(['notifiable_type', 'notifiable_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->dropIndex(['notifiable_type', 'notifiable_id']);
        });

        DB::statement('DELETE FROM notifications'); // Can't safely cast UUIDs back to bigint
        DB::statement('ALTER TABLE notifications ALTER COLUMN notifiable_id TYPE BIGINT USING 0');

        Schema::table('notifications', function (Blueprint $table) {
            $table->index(['notifiable_type', 'notifiable_id']);
        });
    }
};
