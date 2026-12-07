<?php

namespace App\Contracts;

interface FlightGateway
{
    /**
     * Search flights for the given criteria.
     *
     * Criteria shape:
     * [
     *   'slices' => [ ['origin' => 'LHR', 'destination' => 'JFK', 'departure_date' => '2026-12-20'], … ],
     *   'passengers' => [ ['type' => 'adult'], … ],   // or ['age' => 12] for minors
     *   'cabin_class' => 'economy',                    // optional
     * ]
     *
     * @param  array<string, mixed>  $criteria
     * @return array{offer_request_id: string, offers: array<int, array<string, mixed>>}
     */
    public function searchOffers(array $criteria): array;

    /**
     * Suggest airports/cities matching a free-text query — a city,
     * country or airport name, or a 3-letter IATA code — for the
     * flight search pickers. Each result is normalized to:
     * ['type' => 'airport'|'city', 'code' => 'ACC', 'name' => …,
     *  'city' => 'Accra', 'country' => 'Ghana', 'country_code' => 'GH',
     *  'label' => 'Accra, Ghana - Kotoka Airport (ACC)']
     * The `code` is what a search submits; `label` is for display.
     *
     * @return array<int, array<string, mixed>>
     */
    public function suggestPlaces(string $query): array;

    /**
     * Fetch the latest version of an offer (prices go stale quickly).
     *
     * @return array<string, mixed>
     */
    public function getOffer(string $offerId): array;

    /**
     * Create an order from a selected offer.
     *
     * Payload shape:
     * [
     *   'offer_id' => 'off_…',
     *   'passengers' => [ ['id' => 'pas_…', 'title' => 'mr', 'gender' => 'm',
     *                      'given_name' => …, 'family_name' => …, 'born_on' => 'YYYY-MM-DD',
     *                      'email' => …, 'phone_number' => '+44…'], … ],
     *   'payments' => [ ['type' => 'balance', 'currency' => 'GBP', 'amount' => '412.20'] ],
     * ]
     *
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public function createOrder(array $payload): array;

    /**
     * Fetch an order by its Duffel id.
     *
     * @return array<string, mixed>
     */
    public function getOrder(string $orderId): array;

    /**
     * Create a component client key for Duffel's browser card form
     * (Duffel Cards / Duffel Payments). The key is safe to expose to
     * the browser; the API token never leaves the server.
     */
    public function createComponentClientKey(): string;

    /**
     * Subscribe a webhook URL to Duffel order events.
     *
     * @param  array<int, string>  $events
     * @return array{id: string|null, url: string, events: array<int, string>}
     */
    public function createWebhookSubscription(string $url, array $events): array;

    /**
     * Cancel an order (Duffel: create a cancellation, then confirm it).
     *
     * @return array{cancellation_id: string|null, refund_amount: string|null, refund_currency: string|null, raw: array<string, mixed>}
     */
    public function cancelOrder(string $orderId): array;
}
