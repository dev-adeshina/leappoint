<?php

namespace App\Contracts;

interface StayGateway
{
    /**
     * Search accommodations by location and dates.
     *
     * Criteria shape:
     * [
     *   'location' => ['latitude' => 51.5072, 'longitude' => -0.1276, 'radius' => 5],
     *   'check_in_date' => 'YYYY-MM-DD', 'check_out_date' => 'YYYY-MM-DD',
     *   'guests' => [ ['type' => 'adult'], … ],
     *   'rooms' => 1,
     * ]
     *
     * @param  array<string, mixed>  $criteria
     * @return array<int, array<string, mixed>> normalised search results
     */
    public function searchStays(array $criteria): array;

    /**
     * Fetch all rooms/rates for one search result.
     *
     * @return array<int, array<string, mixed>> normalised rooms (each with rates)
     */
    public function fetchRates(string $searchResultId): array;

    /**
     * Request a final quote for a rate (re-checks availability/price).
     *
     * @return array<string, mixed>
     */
    public function createQuote(string $rateId): array;

    /**
     * Fetch a quote by id.
     *
     * @return array<string, mixed>
     */
    public function getQuote(string $quoteId): array;

    /**
     * Create a booking from a quote.
     *
     * Payload shape:
     * [
     *   'quote_id' => 'que_…',
     *   'email' => …, 'phone_number' => '+44…',
     *   'guests' => [ ['given_name' => …, 'family_name' => …, 'born_on' => 'YYYY-MM-DD'], … ],
     *   'accommodation_special_requests' => '…',   // optional
     *   'payments' => [ ['type' => 'card', 'currency' => 'GBP', 'amount' => '…',
     *                     'three_d_secure_session_id' => 'tds_…'] ],  // card mode only
     * ]
     *
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public function createBooking(array $payload): array;

    /**
     * Fetch a booking by its Duffel id.
     *
     * @return array<string, mixed>
     */
    public function getBooking(string $bookingId): array;

    /**
     * Cancel a booking.
     *
     * @return array{refund_amount: string|null, refund_currency: string|null, raw: array<string, mixed>}
     */
    public function cancelBooking(string $bookingId): array;

    /**
     * Component client key for Duffel's browser card form (same as flights).
     */
    public function createComponentClientKey(): string;
}
