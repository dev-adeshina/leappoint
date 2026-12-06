<?php

namespace App\Support\Flights;

use App\Contracts\StayGateway;
use App\Support\Flights\Exceptions\FlightGatewayException;
use Carbon\CarbonImmutable;

/**
 * Deterministic in-process stay gateway for local development and
 * tests. Mirrors the normalised shapes of DuffelStaysGateway.
 */
class FakeStayGateway implements StayGateway
{
    private readonly bool $fail;

    private readonly string $cardOutcome;

    private readonly bool $bookingCancelled;

    /**
     * @param  array<string, mixed>  $config
     */
    public function __construct(array $config = [])
    {
        $this->fail = (bool) ($config['fail'] ?? false);
        $this->cardOutcome = (string) ($config['card_outcome'] ?? 'authorised');
        $this->bookingCancelled = (bool) ($config['booking_cancelled'] ?? false);
    }

    public function searchStays(array $criteria): array
    {
        $this->ensureAvailable();

        $checkIn = (string) ($criteria['check_in_date'] ?? now()->addDays(30)->toDateString());

        return [
            $this->searchResult('fake-sr-1', 'The Marble Arch Hotel', $checkIn, '240.00', true),
            $this->searchResult('fake-sr-2', 'Riverside Stay', $checkIn, '187.50', false),
        ];
    }

    public function fetchRates(string $searchResultId): array
    {
        $this->ensureAvailable();

        return [
            [
                'id' => 'fake-room-1',
                'name' => 'Standard Queen Room',
                'beds' => [['type' => 'queen', 'count' => 1]],
                'rates' => [
                    [
                        'id' => 'fake-rate-1',
                        'total_amount' => '240.00',
                        'total_currency' => 'GBP',
                        'board_type' => 'breakfast_included',
                        'refundable' => true,
                        'cancellation_timeline' => [
                            ['deadline' => '2026-12-10T12:00:00Z', 'description' => 'Free cancellation before this deadline.'],
                        ],
                    ],
                    [
                        'id' => 'fake-rate-2',
                        'total_amount' => '205.00',
                        'total_currency' => 'GBP',
                        'board_type' => 'room_only',
                        'refundable' => false,
                        'cancellation_timeline' => [],
                    ],
                ],
            ],
        ];
    }

    public function createQuote(string $rateId): array
    {
        $this->ensureAvailable();

        return $this->quote($rateId);
    }

    public function getQuote(string $quoteId): array
    {
        $this->ensureAvailable();

        return $this->quote('fake-rate-1', $quoteId);
    }

    public function createBooking(array $payload): array
    {
        $this->ensureAvailable();

        $payment = $payload['payments'][0] ?? null;

        if (is_array($payment) && ($payment['type'] ?? null) === 'card') {
            if (empty($payment['three_d_secure_session_id'])) {
                throw new FlightGatewayException('Fake stay gateway: three_d_secure_session_id is required for card payments.');
            }

            if ($this->cardOutcome === 'declined') {
                throw new FlightGatewayException('Fake stay gateway: card declined by issuer.');
            }

            if ($this->cardOutcome === 'requires_action') {
                throw new FlightGatewayException('three_d_secure authentication required');
            }
        }

        return [
            'id' => 'fake-bok-1',
            'booking_reference' => 'HTLFAKE1',
            'total_amount' => isset($payment['amount']) ? (string) $payment['amount'] : '240.00',
            'total_currency' => $payment['currency'] ?? 'GBP',
            'confirmed_at' => CarbonImmutable::now()->toIso8601String(),
            'key_collection' => null,
            'raw' => ['id' => 'fake-bok-1'],
        ];
    }

    public function getBooking(string $bookingId): array
    {
        $this->ensureAvailable();

        return [
            'id' => $bookingId,
            'booking_reference' => 'HTLFAKE1',
            'total_amount' => '240.00',
            'total_currency' => 'GBP',
            'confirmed_at' => CarbonImmutable::now()->subDay()->toIso8601String(),
            'key_collection' => null,
            'raw' => $this->bookingCancelled
                ? ['id' => $bookingId, 'cancelled_at' => '2026-01-03T10:00:00.000000Z']
                : ['id' => $bookingId],
        ];
    }

    public function cancelBooking(string $bookingId): array
    {
        $this->ensureAvailable();

        return [
            'refund_amount' => '240.00',
            'refund_currency' => 'GBP',
            'raw' => ['id' => 'fake-cancellation-1', 'booking_id' => $bookingId],
        ];
    }

    public function createComponentClientKey(): string
    {
        $this->ensureAvailable();

        return 'fake-component-client-key';
    }

    /**
     * @return array<string, mixed>
     */
    private function searchResult(string $id, string $name, string $checkIn, string $amount, bool $refundable): array
    {
        return [
            'id' => $id,
            'accommodation' => [
                'id' => 'fake-acc-'.$id,
                'name' => $name,
                'description' => 'A comfortable stay near the centre.',
                'rating' => 4,
                'address' => '1 Test Street, London, United Kingdom',
                'amenities' => ['wifi', 'breakfast'],
                'images' => [],
            ],
            'cheapest_rate' => [
                'id' => 'fake-rate-1',
                'total_amount' => $amount,
                'total_currency' => 'GBP',
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function quote(string $rateId, string $quoteId = 'fake-quote-1'): array
    {
        return [
            'id' => $quoteId,
            'total_amount' => '240.00',
            'total_currency' => 'GBP',
            'expires_at' => CarbonImmutable::now()->addMinutes(20)->toIso8601String(),
            'check_in_date' => now()->addDays(30)->toDateString(),
            'check_out_date' => now()->addDays(32)->toDateString(),
            'accommodation' => [
                'id' => 'fake-acc-1',
                'name' => 'The Marble Arch Hotel',
                'description' => 'A comfortable stay near the centre.',
                'rating' => 4,
                'address' => '1 Test Street, London, United Kingdom',
                'amenities' => ['wifi', 'breakfast'],
                'images' => [],
            ],
            'rate' => [
                'id' => $rateId,
                'total_amount' => '240.00',
                'total_currency' => 'GBP',
                'board_type' => 'breakfast_included',
                'refundable' => true,
                'cancellation_timeline' => [
                    ['deadline' => '2026-12-10T12:00:00Z', 'description' => 'Free cancellation before this deadline.'],
                ],
            ],
            'raw' => ['id' => $quoteId, 'rate_id' => $rateId],
        ];
    }

    private function ensureAvailable(): void
    {
        if ($this->fail) {
            throw new FlightGatewayException('Fake stay gateway is unavailable.');
        }
    }
}
