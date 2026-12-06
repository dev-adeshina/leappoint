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
        Schema::table('flight_bookings', function (Blueprint $table) {
            // Duffel Cards (Duffel Payments): the 3DS session used to pay
            // for this booking plus non-sensitive card identifiers
            // returned by the card component (never card numbers).
            $table->string('duffel_three_d_secure_session_id')->nullable()->after('duffel_booking_reference');
            $table->string('card_last_4_digits', 4)->nullable()->after('duffel_three_d_secure_session_id');
            $table->string('card_brand')->nullable()->after('card_last_4_digits');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('flight_bookings', function (Blueprint $table) {
            $table->dropColumn([
                'duffel_three_d_secure_session_id',
                'card_last_4_digits',
                'card_brand',
            ]);
        });
    }
};
