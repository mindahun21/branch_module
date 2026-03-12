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
        // 1. Master list of business events that trigger alerts
        Schema::create('notification_types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->unique(); // e.g., 'user_welcome'
            $table->string('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 2. Delivery channels (Email, SMS, In-App)
        Schema::create('notification_channels', function (Blueprint $table) {
            $table->id();
            $table->string('name', 50)->unique(); // 'email', 'sms', 'in_app'
            $table->string('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 3. Configurable message templates
        Schema::create('notification_templates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('type_id')->constrained('notification_types')->onDelete('cascade');
            $table->foreignId('channel_id')->constrained('notification_channels')->onDelete('cascade');
            $table->string('subject')->nullable(); // Required for email
            $table->text('body'); // Supports {{placeholders}}
            $table->boolean('is_active')->default(true);
            
            // Branch-specific overrides
            $table->uuid('branch_id')->nullable();
            $table->foreign('branch_id')->references('id')->on('branches')->onDelete('cascade');
            
            $table->timestamps();
        });

        // 4. Audit trail for every notification sent
        Schema::create('notification_logs', function (Blueprint $table) {
            $table->id();
            $table->uuid('user_id');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            
            $table->foreignId('type_id')->constrained('notification_types');
            $table->foreignId('channel_id')->constrained('notification_channels');
            $table->foreignId('template_id')->constrained('notification_templates');
            
            $table->enum('status', ['pending', 'sent', 'failed'])->default('pending');
            $table->timestamp('sent_at')->nullable();
            $table->text('error_message')->nullable();
            
            $table->uuid('branch_id')->nullable();
            $table->foreign('branch_id')->references('id')->on('branches')->onDelete('set null');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notification_logs');
        Schema::dropIfExists('notification_templates');
        Schema::dropIfExists('notification_channels');
        Schema::dropIfExists('notification_types');
    }
};
