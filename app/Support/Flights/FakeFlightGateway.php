<?php

namespace App\Support\Flights;

use App\Contracts\FlightGateway;
use App\Support\Flights\Exceptions\FlightGatewayException;
use Carbon\CarbonImmutable;

/**
 * Deterministic in-process flight gateway for local development and
 * tests. Mirrors the normalised shapes of DuffelGateway. Set
 * config('duffel.gateways.fake.fail') to simulate gateway outages.
 */
class FakeFlightGateway implements FlightGateway
{
    private readonly bool $fail;

    private readonly bool $failCreateOrder;

    private readonly bool $orderCancelled;

    private readonly string $cardOutcome;

    private readonly ?string $expiresAt;

    /**
     * @param  array<string, mixed>  $config
     */
    public function __construct(array $config = [])
    {
        $this->fail = (bool) ($config['fail'] ?? false);
        $this->failCreateOrder = (bool) ($config['fail_create_order'] ?? false);
        $this->orderCancelled = (bool) ($config['order_cancelled'] ?? false);
        $this->cardOutcome = (string) ($config['card_outcome'] ?? 'authorised');
        $this->expiresAt = isset($config['expires_at']) ? (string) $config['expires_at'] : null;
    }

    public function searchOffers(array $criteria): array
    {
        $this->ensureAvailable();

        $slices = $criteria['slices'] ?? [];
        $passengers = $criteria['passengers'] ?? [['type' => 'adult']];
        $passengerIds = [];

        foreach (array_values((array) $passengers) as $index => $passenger) {
            $passengerIds[] = [
                'id' => 'fake-pas-'.($index + 1),
                'type' => is_array($passenger) ? ($passenger['type'] ?? 'adult') : 'adult',
                'cabin_class' => $criteria['cabin_class'] ?? 'economy',
            ];
        }

        $offers = [
            $this->offer('fake-off-1', $slices, $passengerIds, '184.20', null),
            $this->offer('fake-off-2', $slices, $passengerIds, '142.60', 'FRA'),
        ];

        return [
            'offer_request_id' => 'fake-arf-1',
            'offers' => $offers,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function suggestPlaces(string $query): array
    {
        $this->ensureAvailable();

        return app(AirportCatalogue::class)->search($query);
    }

    public function getOffer(string $offerId): array
    {
        $this->ensureAvailable();

        return $this->offer($offerId, [[
            'origin' => 'LHR',
            'destination' => 'JFK',
            'departure_date' => now()->addDays(30)->toDateString(),
        ]], [['id' => 'fake-pas-1', 'type' => 'adult', 'cabin_class' => 'economy']], '184.20', null);
    }

    public function createComponentClientKey(): string
    {
        $this->ensureAvailable();

        return 'fake-component-client-key';
    }

    public function createOrder(array $payload): array
    {
        $this->ensureAvailable();

        if ($this->failCreateOrder) {
            throw new FlightGatewayException('Fake gateway: order creation failed.');
        }

        $payment = $payload['payments'][0] ?? [];

        if (($payment['type'] ?? null) === 'card') {
            if (empty($payment['three_d_secure_session_id'])) {
                throw new FlightGatewayException('Fake gateway: three_d_secure_session_id is required for card payments.');
            }

            if ($this->cardOutcome === 'declined') {
                throw new FlightGatewayException('Fake gateway: card declined by issuer.');
            }

            if ($this->cardOutcome === 'requires_action') {
                throw new FlightGatewayException('three_d_secure authentication required');
            }
        }

        $payment = $payload['payments'][0] ?? [];

        return [
            'id' => 'fake-ord-1',
            'booking_reference' => 'FAKE01',
            'total_amount' => isset($payment['amount']) ? (string) $payment['amount'] : '184.20',
            'total_currency' => $payment['currency'] ?? 'GBP',
            'raw' => ['id' => 'fake-ord-1'],
        ];
    }

    public function getOrder(string $orderId): array
    {
        $this->ensureAvailable();

        return [
            'id' => $orderId,
            'booking_reference' => 'FAKE01',
            'total_amount' => '184.20',
            'total_currency' => 'GBP',
            'raw' => $this->orderCancelled
                ? ['id' => $orderId, 'cancelled_at' => '2026-01-02T03:04:05.000000Z']
                : ['id' => $orderId],
        ];
    }

    public function createWebhookSubscription(string $url, array $events): array
    {
        $this->ensureAvailable();

        return [
            'id' => 'fake-webhook-1',
            'url' => $url,
            'events' => $events,
        ];
    }

    public function cancelOrder(string $orderId): array
    {
        $this->ensureAvailable();

        return [
            'cancellation_id' => 'fake-cancellation-1',
            'refund_amount' => '184.20',
            'refund_currency' => 'GBP',
            'raw' => ['id' => 'fake-cancellation-1', 'order_id' => $orderId],
        ];
    }

    /**
     * @param  array<int, mixed>  $slices
     * @param  array<int, array{id: string, type: string, cabin_class: string}>  $passengerIds
     * @return array<string, mixed>
     */
    private function offer(string $id, array $slices, array $passengerIds, string $amount, ?string $via): array
    {
        $normalizedSlices = [];

        foreach (array_values($slices) as $slice) {
            $slice = is_array($slice) ? $slice : [];
            $origin = (string) ($slice['origin'] ?? 'LHR');
            $destination = (string) ($slice['destination'] ?? 'JFK');
            $date = (string) ($slice['departure_date'] ?? now()->addDays(30)->toDateString());
            $departure = CarbonImmutable::parse($date.' 09:00:00', 'UTC');

            if ($via === null) {
                $segments = [[
                    'id' => 'fake-seg-direct',
                    'origin_code' => $origin,
                    'origin_name' => "{$origin} Airport",
                    'destination_code' => $destination,
                    'destination_name' => "{$destination} Airport",
                    'departing_at' => $departure->toIso8601String(),
                    'arriving_at' => $departure->addHours(8)->toIso8601String(),
                    'duration' => 'PT8H',
                    'duration_label' => '8h 0m',
                    'flight_number' => 'FA100',
                    'carrier_name' => 'Fake Air',
                ]];
            } else {
                $segments = [
                    [
                        'id' => 'fake-seg-1',
                        'origin_code' => $origin,
                        'origin_name' => "{$origin} Airport",
                        'destination_code' => $via,
                        'destination_name' => "{$via} Airport",
                        'departing_at' => $departure->toIso8601String(),
                        'arriving_at' => $departure->addHours(1)->addMinutes(30)->toIso8601String(),
                        'duration' => 'PT1H30M',
                        'duration_label' => '1h 30m',
                        'flight_number' => 'FA200',
                        'carrier_name' => 'Fake Air',
                    ],
                    [
                        'id' => 'fake-seg-2',
                        'origin_code' => $via,
                        'origin_name' => "{$via} Airport",
                        'destination_code' => $destination,
                        'destination_name' => "{$destination} Airport",
                        'departing_at' => $departure->addHours(3)->toIso8601String(),
                        'arriving_at' => $departure->addHours(10)->toIso8601String(),
                        'duration' => 'PT7H',
                        'duration_label' => '7h 0m',
                        'flight_number' => 'FA201',
                        'carrier_name' => 'Fake Air',
                    ],
                ];
            }

            $normalizedSlices[] = [
                'origin_code' => $origin,
                'origin_name' => "{$origin} Airport",
                'destination_code' => $destination,
                'destination_name' => "{$destination} Airport",
                'duration' => 'PT8H',
                'duration_label' => '8h 0m',
                'departing_at' => $segments[0]['departing_at'],
                'arriving_at' => $segments[array_key_last($segments)]['arriving_at'],
                'stops' => count($segments) - 1,
                'segments' => $segments,
            ];
        }

        return [
            'id' => $id,
            'owner_name' => 'Fake Air',
            'total_amount' => $amount,
            'total_currency' => 'GBP',
            'expires_at' => $this->expiresAt ?? CarbonImmutable::now()->addMinutes(20)->toIso8601String(),
            'passengers' => $passengerIds,
            'slices' => $normalizedSlices,
        ];
    }

    private function ensureAvailable(): void
    {
        if ($this->fail) {
            throw new FlightGatewayException('Fake flight gateway is unavailable.');
        }
    }
}
