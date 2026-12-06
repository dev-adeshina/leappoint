<?php

namespace App\Jobs;

use App\Models\FlightBooking;
use App\Support\Flights\Exceptions\FlightGatewayException;
use App\Support\Flights\FlightBookingService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SyncFlightBookingStatus implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public string $duffelOrderId,
    ) {}

    /**
     * Execute the job.
     */
    public function handle(FlightBookingService $service): void
    {
        $booking = FlightBooking::query()
            ->where('duffel_order_id', $this->duffelOrderId)
            ->first();

        if ($booking === null) {
            return;
        }

        try {
            $service->syncBookingStatus($booking);
        } catch (FlightGatewayException $exception) {
            Log::warning('Flight booking sync failed', [
                'booking_reference' => $booking->reference,
                'error' => $exception->getMessage(),
            ]);
        }
    }
}
