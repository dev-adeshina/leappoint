<?php

namespace App\Http\Controllers;

use App\Jobs\SyncFlightBookingStatus;
use App\Jobs\SyncHotelBookingStatus;
use App\Models\FlightBooking;
use App\Models\HotelBooking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

/**
 * Duffel webhook receiver. Events like order.updated carry the order in
 * data.object; we never trust the payload's contents — the queued job
 * re-fetches the order from Duffel and reconciles the local booking.
 *
 * Signature (when DUFFEL_WEBHOOK_SECRET is configured):
 * X-Duffel-Signature: t={timestamp},v1={hex HMAC-SHA256(secret, "{t}.{raw}")}.
 */
class DuffelWebhookController extends Controller
{
    public function handle(Request $request): JsonResponse
    {
        if (! $this->signatureIsValid($request)) {
            return response()->json(['success' => false], 401);
        }

        $type = (string) $request->input('type', '');
        $object = $request->input('data.object');

        $orderId = is_array($object) && isset($object['id']) && is_string($object['id'])
            ? $object['id']
            : null;

        if ($orderId !== null
            && str_starts_with($type, 'order.')
            && FlightBooking::query()->where('duffel_order_id', $orderId)->exists()) {
            SyncFlightBookingStatus::dispatch($orderId);
        }

        if ($orderId !== null
            && (str_starts_with($type, 'booking.') || str_starts_with($type, 'stays.'))
            && HotelBooking::query()->where('duffel_booking_id', $orderId)->exists()) {
            SyncHotelBookingStatus::dispatch($orderId);
        }

        return response()->json(['success' => true]);
    }

    private function signatureIsValid(Request $request): bool
    {
        $secret = config('duffel.webhook_secret');

        if (! is_string($secret) || $secret === '') {
            Log::warning('Duffel webhook received without DUFFEL_WEBHOOK_SECRET configured; accepting unverified.');

            return true;
        }

        $header = (string) $request->header('X-Duffel-Signature', '');

        foreach (explode(',', $header) as $part) {
            if (str_starts_with($part, 'v1=')) {
                $expected = hash_hmac('sha256', $this->timestamp($header).'.'.$request->getContent(), $secret);

                return hash_equals($expected, substr($part, 3));
            }
        }

        return false;
    }

    private function timestamp(string $header): string
    {
        foreach (explode(',', $header) as $part) {
            if (str_starts_with($part, 't=')) {
                return substr($part, 2);
            }
        }

        return '';
    }
}
