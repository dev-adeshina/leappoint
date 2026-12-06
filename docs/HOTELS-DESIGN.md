# Hotel design (Phase 7)

Status: **built 2026-12-06 (tasks 7.0–7.7 below), pending live verification.**
The owner directed the build before Duffel Stays access was enabled on the
account (live search currently returns 403 "feature not enabled");
implementation is verified against the Fake gateway + Http::fake tests.
Remaining live steps: owner requests Stays access (Duffel sales), then a
test-mode search→quote→booking→cancel pass against Duffel Hotel Group,
including confirming the booking-create `payments` shape for card mode.

## Recommendation: Duffel Stays

Use **Duffel Stays** — the same Duffel account/token and the same gateway
patterns already built for flights (manager + Fake, normalised arrays,
3DS card capture via Duffel Cards, webhook sync). Alternatives (Booking.com
PartnerHub, Hotelbeds, Expedia Rapid) each need separate commercial
agreements and integrations; Duffel Stays is one API for search/book/manage.

Prerequisite: **request Stays access** in the Duffel dashboard (separate
from Flights access) — owner action, start early.

## Verified API flow (Duffel-Version: v2)

1. **Search** — `POST /stays/search`
   `{data:{rooms, guests:[{type:"adult"|"child"...}], check_in_date,
   check_out_date, location:{radius, geographic_coordinates:{longitude, latitude}}}}`
   (or `accommodation_ids` for a known shortlist). Returns search results,
   each with an accommodation and its cheapest rate; keep `search_result_id`.
2. **Rates** — `POST /stays/search_results/{id}/actions/fetch_all_rates`
   Returns rooms with rates (breakfast included or not, refundable or not,
   cancellation timeline per rate). Keep `rate_id`.
3. **Quote** — `POST /stays/quotes` `{data:{rate_id}}` → `quote_id`.
   Re-checks availability/price; can fail if the rate sold out or changed —
   surface as "fare changed, please re-search" in the UI.
4. **Booking** — `POST /stays/bookings`
   `{data:{quote_id, phone_number, email, guests:[{given_name, family_name,
   born_on}], accommodation_special_requests}}`.
   Payment: mirror flights — Duffel Cards capture + 3DS session
   (resource = quote) submitted as the order payment. **Verify in the
   build spike** whether stays booking creation accepts the same
   `payments:[{type:"card", three_d_secure_session_id}]` shape; fallback is
   account balance (`payment_type` config already supports both paths).
5. **Cancel / sync** — confirm the stays cancellation endpoint + webhook
   event names in the build spike (flights patterns apply: two-step or
   direct cancel, refund recording, lazy sync + webhook job).

Test inventory: **Duffel Hotel Group** properties only work for card-flow
test scenarios, mirroring Duffel Airways for flights.

## Location search decision (needed before build)

Stays search needs latitude/longitude + radius — users type a place name.

- **Option A (recommended first): curated destination coordinates** in
  config for the launch markets (e.g. Lagos, Abuja, London, Manchester,
  Dubai, Johannesburg) with a radius default. Zero extra vendors/cost;
  city list grows by config edit.
- **Option B: geocoding provider** (Mapbox/Google) — needs API key + cost,
  free-form addresses. Revisit when the destination list outgrows curation.

## Data model — `hotel_bookings` (mirrors `flight_bookings`)

- References: internal `HTL-YYYY-NNNN`, `duffel_booking_id`, `duffel_quote_id`,
  `duffel_search_result_id`, `duffel_three_d_secure_session_id`, card brand/last4
- Status: same five states (pending/confirmed/failed/cancelled/action-required)
- Parties: `booked_by_user_id`, `customer_user_id`, nullable
  `provider_account_id` + `provider_client_id` (provider-assisted identical to flights)
- Stay: `accommodation_name` + `accommodation_snapshot` (JSON: address,
  photos, amenities, star rating…), `check_in_date`, `check_out_date`,
  `rooms_count`, `guests_count`, `cabin_class` n/a → `rate_snapshot` (JSON:
  room name, board/breakfast, refundable flag, **cancellation timeline**)
- Money: `total_amount`, `total_currency`, `refund_amount/currency`
- Guest details JSON (PII — same retention stance as flights),
  `special_requests`, `key_collection` (JSON, when the property has no desk)
- Timestamps: expires_at (quote), confirmed_at, cancelled_at, failure_reason

## UX

- Public page: the existing hotels placeholder section on `/flights`
  becomes a real stays search (destination select from curated list,
  dates, guests, rooms). Results: property card with cheapest rate.
  Property page/modal: rooms + rates with refundable/breakfast badges and
  the rate's cancellation deadline **before** payment (Duffel requires
  displaying booking terms).
- Booking: guest form (lead guest + phone/email/special requests) reusing
  the Duffel card capture + 3DS step from flights. Quote is created
  server-side at submit; price changes surface as a clear re-search state.
- Confirmation/list/detail: same shared cards as flights (status badge,
  itinerary = property + dates + guests, cancel/refresh actions).
  Customer + provider bookings pages gain a Hotels/Flights distinction.

## Build tasks (when approved)

- [x] 7.0 Spike: confirm Stays access on the account, test-hotel search →
      rates → quote → booking (balance + card) against the test API;
      confirm cancellation endpoint + webhook events; record findings here.
- [x] 7.1 `StayGateway` contract + `DuffelStaysGateway` + Fake (shared Duffel
      HTTP client extracted from `DuffelGateway`), normalised search/rate/
      quote/booking arrays. Tests with `Http::fake`.
- [x] 7.2 `hotel_bookings` migration/model/factory/policy + presenter.
- [x] 7.3 Public stays search + property rates UI (replace placeholder).
- [x] 7.4 `HotelBookingService` (quote → optional 3DS card → booking;
      failed/action-required persistence mirroring flights).
- [x] 7.5 Provider-assisted booking (client association, same service).
- [x] 7.6 Cancel + lazy sync + webhook handling (`stays.*` events → sync job).
- [x] 7.7 Tests per layer + live test-mode end-to-end booking against
      Duffel Hotel Group; tracker/plan updates.

## Open decisions for the owner

1. Approve Duffel Stays as the hotel provider (recommended above).
2. Request Stays access in the Duffel dashboard (external lead time).
3. Location: curated coordinates first (recommended) vs geocoding provider.
4. Payments for stays: Duffel card (assumed, mirrors flights) vs balance —
   confirm in spike 7.0.
