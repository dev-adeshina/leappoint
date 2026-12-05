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
        Schema::create('consultation_types', function (Blueprint $table) {
            $table->id();
            $table->foreignId('provider_account_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->boolean('is_free')->default(false);
            $table->unsignedInteger('duration_minutes');
            $table->decimal('price', 12, 2)->nullable();
            $table->string('currency', 3)->nullable();
            $table->string('format')->default('online');
            $table->string('timezone')->default('Europe/London');
            $table->unsignedInteger('lead_time_minutes')->default(0);
            $table->unsignedInteger('buffer_minutes')->default(0);
            $table->unsignedInteger('booking_window_days')->nullable();
            $table->text('cancellation_terms')->nullable();
            $table->text('preparation_info')->nullable();
            $table->boolean('auto_confirm')->default(false);
            $table->string('status')->default('active')->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('consultation_types');
    }
};
