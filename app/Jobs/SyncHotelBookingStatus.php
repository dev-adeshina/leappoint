<?php

namespace App\Jobs;

use App\Models\HotelBooking;
use App\Support\Flights\Exceptions\FlightGatewayException;
use App\Support\Flights\HotelBookingService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SyncHotelBookingStatus implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $duffelBookingId,
    ) {}

    public function handle(HotelBookingService $service): void
    {
        $booking = HotelBooking::query()
            ->where('duffel_booking_id', $this->duffelBookingId)
            ->first();

        if ($booking === null) {
            return;
        }

        try {
            $service->syncBookingStatus($booking);
        } catch (FlightGatewayException $exception) {
            Log::warning('Hotel booking sync failed', [
                'booking_reference' => $booking->reference,
                'error' => $exception->getMessage(),
            ]);
        }
    }
}
