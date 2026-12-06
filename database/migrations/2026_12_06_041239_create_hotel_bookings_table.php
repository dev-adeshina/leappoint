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
        Schema::create('hotel_bookings', function (Blueprint $table) {
            $table->id();
            // Internal reference (HTL-YYYY-NNNN); Duffel ids are external.
            $table->string('reference')->unique();
            $table->string('duffel_booking_id')->nullable()->unique();
            $table->string('duffel_quote_id')->nullable();
            $table->string('duffel_rate_id')->nullable();
            $table->string('duffel_search_result_id')->nullable();
            $table->string('duffel_three_d_secure_session_id')->nullable();
            $table->string('card_last_4_digits', 4)->nullable();
            $table->string('card_brand')->nullable();
            $table->string('status')->default('pending')->index();

            $table->foreignId('booked_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('customer_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('provider_account_id')->nullable()->constrained('provider_accounts')->nullOnDelete();
            $table->foreignId('provider_client_id')->nullable()->constrained('provider_clients')->nullOnDelete();

            $table->string('accommodation_name');
            $table->date('check_in_date')->nullable();
            $table->date('check_out_date')->nullable();
            $table->unsignedTinyInteger('rooms_count')->default(1);
            $table->unsignedTinyInteger('guests_count')->default(1);

            $table->decimal('total_amount', 12, 2)->nullable();
            $table->string('total_currency', 3)->nullable();
            $table->decimal('refund_amount', 12, 2)->nullable();
            $table->string('refund_currency', 3)->nullable();

            // Snapshots of search criteria, property, selected rate
            // (incl. cancellation timeline) and guest details. Guest
            // details are personal data — same retention stance as flights.
            $table->json('search_params')->nullable();
            $table->json('accommodation_snapshot')->nullable();
            $table->json('rate_snapshot')->nullable();
            $table->json('guest_details')->nullable();
            $table->text('special_requests')->nullable();
            $table->json('key_collection')->nullable();

            $table->timestamp('expires_at')->nullable();
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->text('failure_reason')->nullable();
            $table->timestamps();

            $table->index(['customer_user_id', 'status']);
            $table->index(['provider_account_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hotel_bookings');
    }
};
