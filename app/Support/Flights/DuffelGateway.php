<?php

namespace App\Support\Flights;

use App\Contracts\FlightGateway;
use App\Support\Flights\Exceptions\FlightGatewayException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

/**
 * Duffel Flights API (v2) client.
 *
 * Endpoints (snake_case, Duffel-Version: v2 header):
 *  - POST /air/offer_requests            create a search
 *  - GET  /air/offers?offer_request_id=…  list offers for a search
 *    (the v1 nested /air/offer_requests/{id}/offers route 404s on v2;
 *    verified against the live test API 2026-12-06)
 *  - GET  /air/offers/{id}                latest offer version
 *  - POST /air/orders                     book an offer
 *  - GET  /air/orders/{id}                fetch an order
 *  - POST /air/order_cancellations        (+ /{id}/actions/confirm) cancel
 *
 * Offers/orders are normalised to the array shapes documented on
 * App\Contracts\FlightGateway; the full Duffel payload is kept under
 * the 'raw' key of orders so booking snapshots lose nothing.
 */
class DuffelGateway implements FlightGateway
{
    private readonly string $baseUrl;

    private readonly ?string $apiKey;

    private readonly int $timeout;

    /**
     * @param  array<string, mixed>  $config
     */
    public function __construct(array $config = [])
    {
        $this->apiKey = isset($config['api_key']) ? (string) $config['api_key'] : null;
        $this->baseUrl = rtrim((string) ($config['base_url'] ?? 'https://api.duffel.com'), '/');
        $this->timeout = (int) ($config['timeout'] ?? 30);
    }

    public function searchOffers(array $criteria): array
    {
        $created = $this->request('POST', '/air/offer_requests', [
            'data' => $criteria,
        ]);

        $offerRequestId = (string) ($created['data']['id'] ?? '');

        if ($offerRequestId === '') {
            throw new FlightGatewayException('Duffel did not return an offer request id.');
        }

        $listed = $this->request('GET', "/air/offers?offer_request_id={$offerRequestId}&limit=100");

        $offers = array_map(
            fn (array $offer): array => $this->normalizeOffer($offer),
            array_values(array_filter($listed['data'] ?? [], 'is_array')),
        );

        return [
            'offer_request_id' => $offerRequestId,
            'offers' => $offers,
        ];
    }

    public function getOffer(string $offerId): array
    {
        $response = $this->request('GET', "/air/offers/{$offerId}");

        return $this->normalizeOffer((array) ($response['data'] ?? []));
    }

    public function createOrder(array $payload): array
    {
        $response = $this->request('POST', '/air/orders', [
            'data' => [
                'selected_offers' => [(string) $payload['offer_id']],
                'passengers' => $payload['passengers'],
                'payments' => $payload['payments'],
            ],
        ]);

        return $this->normalizeOrder((array) ($response['data'] ?? []));
    }

    public function getOrder(string $orderId): array
    {
        $response = $this->request('GET', "/air/orders/{$orderId}");

        return $this->normalizeOrder((array) ($response['data'] ?? []));
    }

    public function createComponentClientKey(): string
    {
        $response = $this->request('POST', '/identity/component_client_keys', [
            'data' => new \stdClass,
        ]);

        $clientKey = $response['data']['component_client_key'] ?? null;

        if (! is_string($clientKey) || $clientKey === '') {
            throw new FlightGatewayException('Duffel did not return a component client key.');
        }

        return $clientKey;
    }

    public function createWebhookSubscription(string $url, array $events): array
    {
        $response = $this->request('POST', '/air/webhooks', [
            'data' => [
                'url' => $url,
                'events' => $events,
            ],
        ]);

        $data = (array) ($response['data'] ?? []);

        return [
            'id' => isset($data['id']) ? (string) $data['id'] : null,
            'url' => (string) ($data['url'] ?? $url),
            'events' => array_values((array) ($data['events'] ?? $events)),
        ];
    }

    public function cancelOrder(string $orderId): array
    {
        $cancellation = $this->request('POST', '/air/order_cancellations', [
            'data' => ['order_id' => $orderId],
        ]);

        $cancellationId = (string) ($cancellation['data']['id'] ?? '');

        if ($cancellationId === '') {
            throw new FlightGatewayException('Duffel did not return a cancellation id.');
        }

        $confirmed = $this->request('POST', "/air/order_cancellations/{$cancellationId}/actions/confirm", [
            'data' => new \stdClass,
        ]);

        $data = (array) ($confirmed['data'] ?? []);

        return [
            'cancellation_id' => $cancellationId,
            'refund_amount' => isset($data['refund_amount']) ? (string) $data['refund_amount'] : null,
            'refund_currency' => isset($data['refund_currency']) ? (string) $data['refund_currency'] : null,
            'raw' => $data,
        ];
    }

    /**
     * Normalise a Duffel offer into the shape the search UI renders and
     * the booking step consumes.
     *
     * @param  array<string, mixed>  $offer
     * @return array<string, mixed>
     */
    private function normalizeOffer(array $offer): array
    {
        $slices = [];

        foreach ((array) ($offer['slices'] ?? []) as $slice) {
            if (! is_array($slice)) {
                continue;
            }

            $segments = [];

            foreach ((array) ($slice['segments'] ?? []) as $segment) {
                if (! is_array($segment)) {
                    continue;
                }

                $segments[] = [
                    'id' => $segment['id'] ?? null,
                    'origin_code' => $segment['origin']['iata_code'] ?? null,
                    'origin_name' => $segment['origin']['name'] ?? null,
                    'destination_code' => $segment['destination']['iata_code'] ?? null,
                    'destination_name' => $segment['destination']['name'] ?? null,
                    'departing_at' => $segment['departing_at'] ?? null,
                    'arriving_at' => $segment['arriving_at'] ?? null,
                    'duration' => $segment['duration'] ?? null,
                    'duration_label' => $this->durationLabel($segment['duration'] ?? null),
                    'flight_number' => trim(
                        (string) ($segment['marketing_carrier']['iata_code'] ?? '')
                        .(string) ($segment['marketing_carrier_flight_number'] ?? ''),
                    ),
                    'carrier_name' => $segment['marketing_carrier']['name']
                        ?? $segment['operating_carrier']['name']
                        ?? null,
                ];
            }

            $first = $segments[0] ?? null;
            $last = $segments === [] ? null : $segments[array_key_last($segments)];

            $slices[] = [
                'origin_code' => $slice['origin']['iata_code'] ?? $first['origin_code'] ?? null,
                'origin_name' => $slice['origin']['name'] ?? $first['origin_name'] ?? null,
                'destination_code' => $slice['destination']['iata_code'] ?? $last['destination_code'] ?? null,
                'destination_name' => $slice['destination']['name'] ?? $last['destination_name'] ?? null,
                'duration' => $slice['duration'] ?? null,
                'duration_label' => $this->durationLabel($slice['duration'] ?? null),
                'departing_at' => $first['departing_at'] ?? null,
                'arriving_at' => $last['arriving_at'] ?? null,
                'stops' => max(0, count($segments) - 1),
                'segments' => $segments,
            ];
        }

        $passengers = [];

        foreach ((array) ($offer['passengers'] ?? []) as $passenger) {
            if (! is_array($passenger)) {
                continue;
            }

            $passengers[] = [
                'id' => $passenger['id'] ?? null,
                'type' => $passenger['type'] ?? null,
                'cabin_class' => $passenger['cabin_class'] ?? null,
            ];
        }

        return [
            'id' => (string) ($offer['id'] ?? ''),
            'owner_name' => $offer['owner']['name'] ?? null,
            'total_amount' => isset($offer['total_amount']) ? (string) $offer['total_amount'] : null,
            'total_currency' => $offer['total_currency'] ?? null,
            'expires_at' => $offer['expires_at'] ?? null,
            'passengers' => $passengers,
            'slices' => $slices,
        ];
    }

    /**
     * @param  array<string, mixed>  $order
     * @return array<string, mixed>
     */
    private function normalizeOrder(array $order): array
    {
        return [
            'id' => isset($order['id']) ? (string) $order['id'] : null,
            'booking_reference' => $order['booking_reference'] ?? null,
            'total_amount' => isset($order['total_amount']) ? (string) $order['total_amount'] : null,
            'total_currency' => $order['total_currency'] ?? null,
            'raw' => $order,
        ];
    }

    private function durationLabel(mixed $iso8601): ?string
    {
        if (! is_string($iso8601) || $iso8601 === '') {
            return null;
        }

        if (preg_match('/PT(?:(\d+)H)?(?:(\d+)M)?/', $iso8601, $matches) !== 1) {
            return $iso8601;
        }

        $hours = (int) ($matches[1] ?? 0);
        $minutes = (int) ($matches[2] ?? 0);

        if ($hours === 0 && $minutes === 0) {
            return $iso8601;
        }

        return $hours > 0 ? "{$hours}h {$minutes}m" : "{$minutes}m";
    }

    /**
     * @param  array<string, mixed>|null  $body
     * @return array<string, mixed>
     */
    private function request(string $method, string $path, ?array $body = null): array
    {
        if ($this->apiKey === null || $this->apiKey === '') {
            throw new FlightGatewayException('Duffel API key is not configured.');
        }

        try {
            $pending = Http::withToken($this->apiKey)
                ->withHeader('Duffel-Version', 'v2')
                ->acceptJson()
                ->timeout($this->timeout);

            $response = $pending->send(
                $method,
                $this->baseUrl.$path,
                $body === null ? [] : ['json' => $body],
            );
        } catch (ConnectionException $exception) {
            throw new FlightGatewayException(
                'Could not reach Duffel: '.$exception->getMessage(),
                previous: $exception,
            );
        }

        if (! $response->successful()) {
            throw new FlightGatewayException($this->errorMessage($response));
        }

        $decoded = $response->json();

        return is_array($decoded) ? $decoded : [];
    }

    private function errorMessage(Response $response): string
    {
        $errors = $response->json('errors');

        if (is_array($errors) && $errors !== []) {
            $first = $errors[0];

            if (is_array($first)) {
                $detail = $first['detail'] ?? $first['title'] ?? null;

                if (is_string($detail) && $detail !== '') {
                    return 'Duffel: '.$detail;
                }
            }
        }

        return 'Duffel request failed with status '.$response->status().'.';
    }
}
