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
        Schema::create('flight_bookings', function (Blueprint $table) {
            $table->id();
            // Internal reference shown to users (FLT-YYYY-NNNN); the Duffel
            // order id is the external reference. Both are always kept.
            $table->string('reference')->unique();
            $table->string('duffel_order_id')->nullable()->unique();
            $table->string('duffel_offer_request_id')->nullable();
            $table->string('duffel_offer_id')->nullable();
            $table->string('status')->default('pending')->index();

            // Who created the booking and who the booking is for. For
            // provider-assisted bookings the provider account/client are
            // set; customer_user_id is the travelling customer when known.
            $table->foreignId('booked_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('customer_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('provider_account_id')->nullable()->constrained('provider_accounts')->nullOnDelete();
            $table->foreignId('provider_client_id')->nullable()->constrained('provider_clients')->nullOnDelete();

            $table->string('origin', 3);
            $table->string('destination', 3);
            $table->date('departure_date')->nullable();
            $table->date('return_date')->nullable();
            $table->unsignedTinyInteger('passengers_count')->default(1);
            $table->string('cabin_class')->nullable();

            $table->decimal('total_amount', 12, 2)->nullable();
            $table->string('total_currency', 3)->nullable();

            // Snapshots of the search criteria, the selected offer and the
            // passenger details submitted to Duffel. Passenger details are
            // personal data — retention rules are still to be decided
            // (document/PII policy), so keep this to what booking needs.
            $table->json('search_params')->nullable();
            $table->json('offer_snapshot')->nullable();
            $table->json('passenger_details')->nullable();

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
        Schema::dropIfExists('flight_bookings');
    }
};
