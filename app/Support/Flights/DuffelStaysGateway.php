<?php

namespace App\Support\Flights;

use App\Contracts\StayGateway;
use App\Support\Flights\Concerns\DuffelApiClient;
use App\Support\Flights\Exceptions\FlightGatewayException;

/**
 * Duffel Stays (v2) client.
 *
 * Flow: POST /stays/search → POST /stays/search_results/{id}/actions/fetch_all_rates
 * → POST /stays/quotes → POST /stays/bookings; cancel via
 * POST /stays/bookings/{id}/actions/cancel. Responses are normalised
 * defensively (field locations vary between list/detail payloads);
 * orders keep the full payload under 'raw' where applicable.
 */
class DuffelStaysGateway implements StayGateway
{
    use DuffelApiClient;

    /**
     * @param  array<string, mixed>  $config
     */
    public function __construct(array $config = [])
    {
        $this->initDuffelClient($config);
    }

    public function searchStays(array $criteria): array
    {
        $location = (array) ($criteria['location'] ?? []);

        $response = $this->duffelRequest('POST', '/stays/search', [
            'data' => [
                'rooms' => (string) ($criteria['rooms'] ?? 1),
                'location' => [
                    'radius' => (string) ($location['radius'] ?? 5),
                    'geographic_coordinates' => [
                        'longitude' => (float) ($location['longitude'] ?? 0),
                        'latitude' => (float) ($location['latitude'] ?? 0),
                    ],
                ],
                'check_in_date' => $criteria['check_in_date'],
                'check_out_date' => $criteria['check_out_date'],
                'guests' => $criteria['guests'],
            ],
        ]);

        $results = $response['data']['search_results']
            ?? $response['data']['results']
            ?? $response['data']
            ?? [];

        return array_map(
            fn (array $result): array => $this->normalizeSearchResult($result),
            array_values(array_filter(is_array($results) ? $results : [], 'is_array')),
        );
    }

    public function fetchRates(string $searchResultId): array
    {
        $response = $this->duffelRequest('POST', "/stays/search_results/{$searchResultId}/actions/fetch_all_rates", [
            'data' => new \stdClass,
        ]);

        $data = (array) ($response['data'] ?? []);
        $rooms = $data['rooms']
            ?? $data['accommodation']['rooms']
            ?? $data['rooms_and_rates']
            ?? [];

        return array_map(
            fn (array $room): array => $this->normalizeRoom($room),
            array_values(array_filter(is_array($rooms) ? $rooms : [], 'is_array')),
        );
    }

    public function createQuote(string $rateId): array
    {
        $response = $this->duffelRequest('POST', '/stays/quotes', [
            'data' => ['rate_id' => $rateId],
        ]);

        return $this->normalizeQuote((array) ($response['data'] ?? []));
    }

    public function getQuote(string $quoteId): array
    {
        $response = $this->duffelRequest('GET', "/stays/quotes/{$quoteId}");

        return $this->normalizeQuote((array) ($response['data'] ?? []));
    }

    public function createBooking(array $payload): array
    {
        $data = [
            'quote_id' => $payload['quote_id'],
            'phone_number' => $payload['phone_number'],
            'email' => $payload['email'],
            'guests' => $payload['guests'],
        ];

        if (! empty($payload['accommodation_special_requests'])) {
            $data['accommodation_special_requests'] = $payload['accommodation_special_requests'];
        }

        if (! empty($payload['payments'])) {
            $data['payments'] = $payload['payments'];
        }

        $response = $this->duffelRequest('POST', '/stays/bookings', [
            'data' => $data,
        ]);

        return $this->normalizeBooking((array) ($response['data'] ?? []));
    }

    public function getBooking(string $bookingId): array
    {
        $response = $this->duffelRequest('GET', "/stays/bookings/{$bookingId}");

        return $this->normalizeBooking((array) ($response['data'] ?? []));
    }

    public function cancelBooking(string $bookingId): array
    {
        $response = $this->duffelRequest('POST', "/stays/bookings/{$bookingId}/actions/cancel", [
            'data' => new \stdClass,
        ]);

        $data = (array) ($response['data'] ?? []);

        return [
            'refund_amount' => isset($data['refund_amount']) ? (string) $data['refund_amount'] : null,
            'refund_currency' => isset($data['refund_currency']) ? (string) $data['refund_currency'] : null,
            'raw' => $data,
        ];
    }

    public function createComponentClientKey(): string
    {
        $response = $this->duffelRequest('POST', '/identity/component_client_keys', [
            'data' => new \stdClass,
        ]);

        $clientKey = $response['data']['component_client_key'] ?? null;

        if (! is_string($clientKey) || $clientKey === '') {
            throw new FlightGatewayException('Duffel did not return a component client key.');
        }

        return $clientKey;
    }

    /**
     * @param  array<string, mixed>  $result
     * @return array<string, mixed>
     */
    private function normalizeSearchResult(array $result): array
    {
        $accommodation = is_array($result['accommodation'] ?? null) ? $result['accommodation'] : [];
        $cheapest = $result['cheapest_rate'] ?? null;

        return [
            'id' => (string) ($result['id'] ?? ''),
            'accommodation' => $this->normalizeAccommodation($accommodation),
            'cheapest_rate' => is_array($cheapest) ? [
                'id' => $cheapest['id'] ?? null,
                'total_amount' => isset($cheapest['total_amount']) ? (string) $cheapest['total_amount'] : null,
                'total_currency' => $cheapest['total_currency'] ?? null,
            ] : null,
        ];
    }

    /**
     * @param  array<string, mixed>  $accommodation
     * @return array<string, mixed>
     */
    private function normalizeAccommodation(array $accommodation): array
    {
        $location = is_array($accommodation['location'] ?? null) ? $accommodation['location'] : [];
        $address = is_array($location['address'] ?? null) ? $location['address'] : [];

        $images = [];
        foreach ((array) ($accommodation['images'] ?? $accommodation['photos'] ?? []) as $image) {
            if (is_array($image) && isset($image['url'])) {
                $images[] = (string) $image['url'];
            } elseif (is_string($image)) {
                $images[] = $image;
            }
        }

        return [
            'id' => $accommodation['id'] ?? null,
            'name' => $accommodation['name'] ?? null,
            'description' => $accommodation['description'] ?? null,
            'rating' => $accommodation['rating'] ?? $accommodation['star_rating'] ?? null,
            'address' => trim(implode(', ', array_filter([
                $address['line_one'] ?? null,
                $address['city'] ?? null,
                $address['region'] ?? null,
                $address['country_code'] ?? null,
            ]))),
            'amenities' => array_values(array_filter((array) ($accommodation['amenities'] ?? []), 'is_string')),
            'images' => $images,
        ];
    }

    /**
     * @param  array<string, mixed>  $room
     * @return array<string, mixed>
     */
    private function normalizeRoom(array $room): array
    {
        $rates = [];

        foreach ((array) ($room['rates'] ?? []) as $rate) {
            if (! is_array($rate)) {
                continue;
            }

            $timeline = [];

            foreach ((array) ($rate['cancellation_timeline'] ?? []) as $entry) {
                if (is_array($entry)) {
                    $timeline[] = [
                        'deadline' => $entry['deadline'] ?? null,
                        'description' => $entry['description'] ?? null,
                    ];
                }
            }

            $rates[] = [
                'id' => (string) ($rate['id'] ?? ''),
                'total_amount' => isset($rate['total_amount']) ? (string) $rate['total_amount'] : null,
                'total_currency' => $rate['total_currency'] ?? null,
                'board_type' => $rate['board_type'] ?? null,
                'refundable' => (bool) ($rate['refundable'] ?? false),
                'cancellation_timeline' => $timeline,
            ];
        }

        return [
            'id' => (string) ($room['id'] ?? ''),
            'name' => $room['name'] ?? null,
            'beds' => $room['beds'] ?? null,
            'rates' => $rates,
        ];
    }

    /**
     * @param  array<string, mixed>  $quote
     * @return array<string, mixed>
     */
    private function normalizeQuote(array $quote): array
    {
        $rate = is_array($quote['rate'] ?? null) ? $quote['rate'] : [];
        $accommodation = is_array($quote['accommodation'] ?? null) ? $quote['accommodation'] : [];

        return [
            'id' => (string) ($quote['id'] ?? ''),
            'total_amount' => isset($quote['total_amount']) ? (string) $quote['total_amount'] : null,
            'total_currency' => $quote['total_currency'] ?? null,
            'expires_at' => $quote['expires_at'] ?? $rate['expires_at'] ?? null,
            'check_in_date' => $quote['check_in_date'] ?? null,
            'check_out_date' => $quote['check_out_date'] ?? null,
            'accommodation' => $accommodation !== [] ? $this->normalizeAccommodation($accommodation) : null,
            'rate' => $rate !== []
                ? ($this->normalizeRoom(['id' => $rate['id'] ?? null, 'rates' => [$rate]])['rates'][0] ?? null)
                : null,
            'raw' => $quote,
        ];
    }

    /**
     * @param  array<string, mixed>  $booking
     * @return array<string, mixed>
     */
    private function normalizeBooking(array $booking): array
    {
        return [
            'id' => isset($booking['id']) ? (string) $booking['id'] : null,
            'booking_reference' => $booking['reference'] ?? $booking['booking_reference'] ?? null,
            'total_amount' => isset($booking['total_amount']) ? (string) $booking['total_amount'] : null,
            'total_currency' => $booking['total_currency'] ?? null,
            'confirmed_at' => $booking['confirmed_at'] ?? null,
            'key_collection' => $booking['key_collection'] ?? null,
            'raw' => $booking,
        ];
    }
}
