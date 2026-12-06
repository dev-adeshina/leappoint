# Progress tracker

Companion to [`REMAINING-TASKS.md`](./REMAINING-TASKS.md) (the saved backlog —
do not edit that text). **Update this file after every session of work**, in
the same commit as the code, so the next agent can tell what is done, what is
left, and where to start.

Last updated: 2026-12-06 (Phase 1 completion session).
Base commit: `69305ac fix(payments): harden checkout verification, refunds and hold expiry`.

> ⚠️ **UNCOMMITTED WORK WARNING (2026-12-06):** most of the ✅ items below were
> built in an earlier uncommitted work-in-progress tree: 62 modified files +
> 45 new files on top of `69305ac`. Do **not** reset/checkout anything without
> inspecting `git status` first. At audit time: `php artisan test` = 152 passed,
> `npm run types:check` = clean. After the 2026-12-06 Phase 1 session:
> **162 tests passed**, types/build/pint clean on touched files. A commit of
> that tree is still outstanding unless `git log` shows it.

Status key: ✅ done (built + tested) · 🟡 partial · ❌ not built · 🔒 blocked
on a §14 decision (see below) · ⚠️ built in the uncommitted WIP tree, verify
before relying on it.

---

## Phase 1 — loose ends

| #    | Area                                                                                                          | Status                            | Evidence / remaining                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---- | ------------------------------------------------------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1  | Availability management (add/edit weekly + specific-date rules)                                               | ✅ ⚠️                             | `POST/PATCH/DELETE /provider/appointments/availability…` in `Provider\AppointmentController` (`storeAvailability` enforces weekday XOR date + overlap checks); create form, inline edit form (weekday/date + times, overlap-checked server-side), activate/deactivate + remove in `provider/appointments.tsx`; tested in `AppointmentLifecycleTest` (create, retime, weekly→specific-date switch, overlap rejection). Edit completed 2026-12-06.                                                                                                                                                                                                                                                                                                        |
| 1.2  | Appointment lifecycle (customer cancel/reschedule-request, provider reschedule, meeting link)                 | ✅ ⚠️ (hardened 2026-12-06)       | Customer: `POST /customer/appointments/{id}/cancel`, `…/reschedule` ("request reschedule" → `rescheduling_requested`) in `AppointmentController`, UI in `customer/appointments.tsx`. Provider: real reschedule with server-side slot re-validation (`PATCH …/reschedule`, `ConsultationSlotValidator`); meeting link stored via `meetingDetails` and shown to customer as "Join meeting" when confirmed+online. Tested in `AppointmentLifecycleTest`. **Remaining/note:** paid-appointment cancellation does **not** auto-refund (refund policy is §14 decision #3; UI copy says so).                                                                                                                                                          |
| 1.3  | Workflow templates (provider create/edit/apply; admin categories + templates CRUD)                            | ✅ ⚠️ (nav 🟡)                    | Provider: create with milestones, apply to a case, and **edit** name/category/milestones (`Provider\WorkflowTemplateController::update`, inline `TemplateEditForm`); Admin: category create/edit + template create/**edit** on the combined "Categories & workflow templates" page (`Admin\CategoryController::updateTemplate`, same shared form component). Tested in `WorkflowTemplateTest` + `AdminCatalogueTest`. **Remaining (cosmetic):** both admin nav entries still render that one shared page. Edit completed 2026-12-06.                                                                                                                                                                       |
| 1.4  | Support & reporting (customer/provider cases, report message/conversation, audited admin conversation access) | ✅ ⚠️                             | `SupportController` (customer + provider routes, `customer/support(.tsx)`, `provider/support(.tsx)`); conversations reportable from the messages pages (`?relatedConversation=` links, participant-checked server-side); admin sees the attached conversation and the view is audit-logged (`Admin\SupportController::show` → "Viewed conversation for support"). Tested in `SupportTest`. **Note:** reporting attaches the _conversation_; there is no per-message report target.                                                                                                                                                                                                                                                             |
| 1.5  | Provider notifications (page + bell + `AppointmentBooked` actually sent)                                      | ✅ ⚠️                             | `GET /provider/notifications` (`Provider\NotificationController`), provider-layout nav/bell → notifications; `AppointmentBooked` sent on booking in `AppointmentController::store`, tested in `NotificationDeliveryTest`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 1.6  | Account suspension enforcement (at login and on requests)                                                     | ✅ ⚠️ (login hardened 2026-12-06) | `EnsureUserIsActive` web middleware (appended in `bootstrap/app.php`) signs suspended users out on their next request; `Fortify::authenticateUsing` now also rejects suspended users at login. Tested in `SuspendedAccountTest`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 1.7  | Notification preferences UI (PRD 8.1)                                                                         | ✅ ⚠️                             | `GET/PATCH /settings/notifications` (`Settings\NotificationController`, `settings/notifications.tsx`, migration `add_notification_preferences_to_users_table`); all notification classes use the `RespectsNotificationPreferences` trait so email/in-app toggles filter channels. Tested in `Settings\NotificationPreferencesTest` + `NotificationDeliveryTest`.                                                                                                                                                                                                                                                                                                                                                                               |
| 1.8  | Direct purchase ("buy fixed-price listing now")                                                               | ✅ ⚠️                             | `POST /services/{service}/purchase` (`PurchaseController` + `CreateServiceOrder` action) creates order + starts checkout for fixed/BOTH pricing, rejects quote-only listings; buy button on `service-detail.tsx`. Tested in `DirectPurchaseTest`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 1.9  | Discovery filters (provider type, language, availability)                                                     | ✅ ⚠️                             | `PublicController::services` accepts `providerType`, `language` (JSON contains), `availability=available` (active consultation type with an active rule) alongside q/category/destination/pricing; selects/toggle in `public/services.tsx`. Covered in `PublicCatalogueTest`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 1.10 | Pagination on list endpoints (SDD NFR)                                                                        | 🟡 ⚠️                             | Main lists paginate(12–50) with `PaginationPresenter` meta + `pagination.tsx` UI: services, providers, appointments (customer/provider), orders, inquiries, clients, team (main list), messages (inbox), support, reviews, commissions, payments, audit, users, listings, provider-applications. **Remaining `->get()`:** bounded/small lists only — home featured (`take(3)`), provider profile's own services + reviews (`take(20)`), dashboard roll-ups (`customer/overview` loads all orders for stats/board — 🟡 candidate to aggregate), a conversation's messages, admin categories/templates config lists, per-provider consultation types/availability. Decide per-list whether bounding is acceptable before adding more paginators. |
| 1.11 | Attachments in chat/milestones                                                                                | 🔒                                | Correctly not built. Blocked on §14 decision #4 (document types/retention/access).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

Realtime messaging (Reverb + private channels + `MessageSent`) and the
admin/listing/provider/order/support/audit tools predate this tracker — done.

---

## Phase 2 — service transactions & operations

| Area                                                                                                                             | Status                                | Evidence / remaining                                                                                                                                                                                                                                                                                                                              |
| -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gateway abstraction, checkout, webhook/callback verification, refunds, commission recording, admin payments/refunds, hold expiry | ✅ (committed, `69305ac` and earlier) | `app/Support/Payments/*`, `PaymentCheckoutTest`, `PaymentGatewayTest`.                                                                                                                                                                                                                                                                            |
| Currency blocker (app is GBP; Paystack does not support GBP)                                                                     | ❌ 🔒                                 | Still GBP everywhere (`currency` defaults `'GBP'`). Blocked on §14 decision #1 (launch market/currency), then validate live Paystack.                                                                                                                                                                                                             |
| Payment notifications (success/failure/refund)                                                                                   | ✅ ⚠️                                 | `PaymentStatusChanged` notification sent from `PaymentService` on success/failure/refund paths; tested in `PaymentNotificationsCommissionTest`. (In the suggested order this was #2 — done in WIP, but appointment _reminders_ are not built; no scheduler/reminder job exists.)                                                                  |
| Commission reversal on refund + admin commission view                                                                            | ✅ ⚠️                                 | Reversal in `PaymentService` refund path; `GET /admin/commissions` (`Admin\CommissionController`, `admin/commissions.tsx`). Tested in `PaymentNotificationsCommissionTest`.                                                                                                                                                                       |
| Provider payouts                                                                                                                 | ❌ 🔒                                 | Only `payout_records` table/model/factory exist. Blocked on §14 decision #2 (settlement model).                                                                                                                                                                                                                                                   |
| Reviews & moderation                                                                                                             | ✅ ⚠️                                 | `reviews` migration + `Review` model/policy/factory; customer create (`Customer\ReviewController`), provider respond (`Provider\ReviewController`), admin moderation queue (`Admin\ReviewController`, `admin/reviews.tsx`), public rating display/summary on provider profile + review form after completed appointments. Tested in `ReviewTest`. |
| Expanded workflow templates & case reporting/exports                                                                             | 🟡 ⚠️                                 | Provider authoring done (1.3); **case reports/exports not built**.                                                                                                                                                                                                                                                                                |
| Secure attachments                                                                                                               | 🔒                                    | Blocked on §14 decision #4.                                                                                                                                                                                                                                                                                                                       |

---

## Phase 3 — travel booking

🟡 In progress (started 2026-12-06, slice steps 1–3 done). Duffel **test-mode**
token via `DUFFEL_API_KEY` in `.env`; `config/duffel.php` (`DUFFEL_DRIVER`
optional; auto: Duffel when a key exists, else Fake).

- ✅ **Step 1 — adapter:** `App\Contracts\FlightGateway` +
  `App\Support\Flights\{DuffelGateway,FakeFlightGateway,FlightGatewayManager}`
  mirroring `app/Support/Payments/*`. Duffel API **v2** (`Duffel-Version: v2`
  header): `POST /air/offer_requests`, offers via
  `GET /air/offers?offer_request_id=…&limit=100` (the v1 nested
  `/air/offer_requests/{id}/offers` route 404s on v2 — verified live),
  `GET /air/offers/{id}`, `POST /air/orders`, `GET /air/orders/{id}`,
  cancellation via `POST /air/order_cancellations` + `…/actions/confirm`.
  Offers normalised (owner/amount/currency/expiry/passengers/slices/segments
  with duration labels + flight numbers); orders keep full payload under
  `raw`. Tested with `Http::fake` in `DuffelGatewayTest` (the fakes caught
  two real bugs: 201-vs-200 handling and Http `send()` body encoding).
  **Live smoke (2026-12-06, test token):** LHR→JFK search returned 100 offers;
  first: British Airways £221.80 GBP, LHR→JFK non-stop, BA1516.
- ✅ **Step 2 — model:** `flight_bookings` migration + `FlightBooking` model +
  factory. Statuses `pending/confirmed/failed/cancelled/action-required`
  (`FlightBooking::statuses()`); internal `reference` (FLT-…) plus unique
  nullable `duffel_order_id`; `booked_by_user_id`/`customer_user_id`/
  `provider_account_id`/`provider_client_id`; route/dates/passengers/cabin;
  amount/currency; JSON `search_params`/`offer_snapshot`/`passenger_details`
  (PII — retention undecided, see §14 #4); expiry/confirmed/cancelled timestamps.
- ✅ **Step 3 — real search:** `GET /flights` → `FlightSearchController`;
  `public/flights.tsx` rewritten against normalised offers (inertia `<Form>`
  GET search: IATA codes, dates, passengers 1–9, cabin; per-field errors;
  gateway failures render an inline error, not a 500; "Preview fares" badge
  when the Fake driver or a test-mode token is in use; booking button is
  disabled "coming soon" until step 4). Mock data no longer used on this page
  (customer/provider bookings pages are still mocks — steps 4–6).
  **Polish TODO:** the page renders the full first Duffel page (100 offers) —
  consider capping/sorting (cheapest first) when adding booking.
- ✅ **Step 4 — customer direct booking (done 2026-12-06):**
  `FlightBookingService::bookForCustomer` re-fetches the offer, rejects
  expired fares and passenger-count mismatches (validation, no row), persists
  a pending `FlightBooking` (FLT-… reference, snapshots, passenger details),
  creates the Duffel order (`payments:[{type: config duffel.payment_type =
  balance, currency, amount}]`), then marks confirmed (Duffel order id +
  booking reference/PNR stored) or failed (reason stored, row kept).
  UI: search results' "Book this flight" (guests → login) →
  `customer/flight-book.tsx` passenger form (lead passenger prefilled from
  the account) → `customer/flight-booking-detail.tsx`; `customer/bookings.tsx`
  is now the real paginated list (own bookings only). `FlightBookingPolicy`
  gates detail views (customer/booked-by/provider member). Tests:
  `CustomerFlightBookingTest` (9). **Live-validated** against the Duffel test
  API: a test-mode order was created end-to-end (PNR issued), proving the
  passenger/payment payload shape. ⚠️ Customer payment collection is NOT
  wired (no card charge before ordering) — Duffel guide says charge the
  customer yourself first; that, and balance-vs-Duffel-Payments (§14 #7),
  gates live (non-test) booking.
- ✅ **Step 5 — provider-assisted booking (done 2026-12-06):**
  `FlightBookingService::bookForProvider` (shared `performBooking` core with
  the customer flow) records provider account + client + booked-by, with
  `customer_user_id` from the client's linked user when present.
  `Provider\FlightBookingController`: search at `/provider/flights` reuses
  the public search page with `bookingBasePath=/provider/flights/book`;
  book form (`provider/flight-book.tsx`, shared `FlightPassengerForm` +
  client selector, lead passenger prefilled from the client) enforces the
  client belongs to the provider's accounts (403 otherwise, tested);
  `provider/bookings.tsx` is now the real list and
  `provider/flight-booking-detail.tsx` the detail (shared
  `FlightBookingDetailCard`). Tests: `ProviderFlightBookingTest`.
- ✅ **Step 6 — cancellation + status sync (done 2026-12-06):**
  `cancelBooking` (confirmed-only, Duffel two-step cancel, refund
  amount/currency + cancelled_at stored — new columns) and
  `syncBookingStatus` (re-fetch order; refresh PNR/totals, detect
  cancellation, confirm pending) in the service, exposed as
  cancel/sync POSTs in both workspaces with confirm-dialog UI
  (`FlightBookingActions`). Webhooks: `POST /webhooks/duffel`
  (`DuffelWebhookController`) verifies `X-Duffel-Signature`
  (`t=…,v1=` HMAC-SHA256 of `"{t}.{raw}"`, secret `DUFFEL_WEBHOOK_SECRET`
  — set it in the Duffel dashboard + `.env` when enabling; without a
  secret the endpoint accepts but logs a warning), queues
  `SyncFlightBookingStatus` for known `order.*` events, always re-fetches
  rather than trusting payloads. Tests: `DuffelWebhookTest` (signed accept,
  unsigned reject, unknown-order no-op, job reconciliation). ⚠️ Still to
  do: create the actual webhook subscription in the Duffel dashboard
  (events: `order.updated`, `order.airline_initiated_change_detected`,
  `order.created`) once a public URL exists, and confirm Duffel's
  cancelled-order shape against a live cancelled test order (sync mapping
  currently keys off order `status=cancelled`/`cancelled_at`).
- 🔒 **Step 7 — hotels:** only after §14 #6 (provider selection). No
  `hotel_bookings` model yet.
§14 #7 partially answered (account + test token exist, live search verified);
still to confirm before live booking: Duffel balance funding vs Duffel
Payments (card), and a live token. Booking status states: pending, confirmed,
failed, cancelled, action-required (dual internal/external references).

## Later phase

Voice/video calling evaluation (out of MVP) and calendar integrations — ❌,
not started, by design.

## Cross-cutting / architecture / ops

| Item                                                                | Status   | Notes                                                                                                                                                                                |
| ------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Public/mobile JSON `/api/*` contract                                | ❌       | App is Inertia web-only. Legitimate same-origin choice; build only if a client needs it.                                                                                             |
| Queue worker + scheduler in production                              | ❌ (ops) | Scheduler now **required** (`appointments:expire-unpaid` in `routes/console.php`). Local `php artisan dev` runs queue/scheduler/Reverb.                                              |
| Backups/restore, monitoring/error reporting, HTTPS, production mail | ❌ (ops) | Not configured in repo; §14 decision #10.                                                                                                                                            |
| Accessibility                                                       | 🟡       | Pending launch-market selection (§14 #1).                                                                                                                                            |
| Audit coverage                                                      | 🟡 ⚠️    | Admin/account/payment/category/template/support actions logged via `AuditLogger`; admin _conversation_ viewing now audited (1.4). Any future admin message access must stay audited. |

## Decisions (SDD §14) — owner-directed 2026-12-06; see IMPLEMENTATION-PLAN.md

1. ✅ **Multi-currency incl. NGN** (default NGN; per-record currency array)
   → Phase 1. Market wording still open under #5.
2. ✅ **Platform collects; complete payouts** (earnings − commission, per
   currency, admin-paid over `payout_records`) → Phase 2.
3. ✅ **No auto-refund** — refunds admin/manual only; flights follow Duffel
   airline refund quotes. Closed; nothing to build.
4. ✅ **Build chat attachments** with defaults (private disk, ≤10MB,
   allow-listed types, context policies, audited admin downloads) → Phase 4.
5. Provider verification checks (public profile wording) — still open, non-blocking.
6. ✅ **Hotels: later** — design ready in `HOTELS-DESIGN.md` (recommends
   Duffel Stays, verified API flow); build awaits the owner's provider
   confirmation + Stays access request.
7. ✅ **Duffel Payments (not Paystack) for flights** — card payments via
   Duffel, `action-required` for 3DS → Phase 3. Still needs account
   enablement + live token (external wait, start day 1 of the plan).
8. Team role permission matrix — still open, non-blocking.
9. Meeting-link provider choice, free-consultation limits — still open;
   provider-supplied URLs remain the mechanism.
10. Email: **Resend wired 2026-12-06** (key present in `.env`, test send
   accepted via `delivered@resend.dev`; production needs a verified
   sending domain in `MAIL_FROM_ADDRESS`). Error reporting: Sentry package
   wired, inactive until owner sets `SENTRY_LARAVEL_DSN`. VPS/backups in
   DEPLOYMENT.md runbook.

---

## Session log

### 2026-12-06 — audit + Phase 1 completion

- Inspected the tree against `REMAINING-TASKS.md`: found the 62-modified +
  45-new-file uncommitted WIP implementing most of Phase 1 and parts of
  Phase 2 (payment notifications, commission reversal/view, reviews).
  Baseline at audit: 152 tests passing, `tsc` clean. Saved the backlog and
  this tracker; **nothing from the WIP was committed in this session** —
  commit it (after running the checks below) before starting new work.
- Gaps found in the WIP and fixed in this session:
    1. **Suspension at login:** Fortify login accepted suspended users (the
       middleware only kicked them on the _next_ request). Added
       `Fortify::authenticateUsing` rejection + test.
    2. **Appointment notifications:** customer cancel/reschedule-request did
       not notify the provider (UI copy promised it); provider reschedule did
       not notify the customer and left `rescheduling_requested` stuck.
       Provider reschedule now restores `confirmed` when it resolves a
       customer request, and both sides are notified via `AppointmentBooked`
       (respecting notification preferences) + tests.
    3. **Meeting-link safety:** `meetingDetails` accepted any string and was
       rendered as an `<a href>` (stored `javascript:` risk). Server now
       requires an http(s) URL; the customer page only renders a link for
       http(s) values. Test added.
    4. **Fake report button:** the customer messages page had a
       "Report conversation" button that only set local state. Replaced with
       a real link to the support form with the conversation attached.
    5. **Availability rule editing (1.1):** `PATCH …/availability/{id}` now
       accepts day/date changes (weekday XOR specific date, overlap-checked
       excluding self) plus times; inline edit form on the provider page.
    6. **Workflow-template editing (1.3):** provider and admin `update`
       endpoints accept name/category/milestone replacement (applied cases
       keep their copies; `workflow_template_milestone_id` is nullOnDelete);
       shared `TemplateEditForm` component used by both pages.
- Still open from Phase 1 (next agent):
    - 1.3 cosmetic: split the admin categories/templates nav to distinct
      pages if desired (both entries still render the combined page).
    - 1.10 dashboard `->get()` roll-ups (customer overview loads all orders).
    - Appointment reminders (no reminder job or scheduler entry yet).
    - Pre-existing PHPStan debt in the WIP: 8 `nullsafe.neverNull` errors in
      `MarketplacePresenter` / `CategoryController` / provider
      `WorkflowTemplateController` (relations Larastan infers non-nullable,
      but several are genuinely nullable FKs, so do not just drop `?->` —
      fix relation typing/docblocks properly). Run phpstan with
      `--memory-limit=1G` (default 128M OOMs in this environment).
- Checks run after this session's changes: `php artisan test` = **162 passed**,
  `npm run types:check` clean, `npm run build` OK,
  `vendor/bin/pint --dirty --format agent` passed, `vp check` clean on the
  six touched tsx files (note: repo-wide `vp check` still flags pre-existing
  formatting in untouched WIP/docs files — fix per-file, don't sweep).
  PHPStan clean on the appointment/auth controllers touched first; the 8
  pre-existing errors above remain on the files listed there.

### 2026-12-06 (later) — Duffel token received, Phase 3 prep

- Owner added `DUFFEL_API_KEY` to `.env` (verified present and loaded via
  `config/duffel.php`; token is **test mode** — value not recorded here).
  Added `config/duffel.php` (`api_key`, `base_url`, `timeout`) and a
  `.env.example` stub. No adapter, models, routes, or UI changes yet;
  flights/bookings pages remain mocks. §14 #7 partially answered (see above).
- Owner redirected priority: start Phase 3 flight search/booking slice ahead
  of the remaining Phase 2 leftovers (currency/payouts still blocked on
  decisions anyway). Next step is slice item 1 in the Phase 3 section.

### 2026-12-06 (later) — Phase 3 slice steps 1–3 built ("start")

- Adapter + manager + Fake + config driver as detailed in the Phase 3
  section; migration/model/factory for `flight_bookings`; public search
  rewired (`FlightSearchController`, `public/flights.tsx`). Live smoke
  against the Duffel test API passed (see Phase 3 section). Tests:
  `DuffelGatewayTest`, `FlightSearchTest`, `FlightBookingModelTest` (12 new;
  suite total 174 passed). Types/build/pint/vp-check clean on touched files;
  PHPStan clean on all new PHP files.
- Next Phase 3 step (4): customer direct booking — needs the owner's §14 #7
  confirmation (Duffel balance vs Duffel Payments) before live checkout;
  test-mode booking can proceed without it.

### 2026-12-06 (later) — Phase 3 step 4 built (customer booking)

- `FlightBookingService`, `Customer\FlightBookingController` (book form,
  store, bookings index/show), `FlightBookingPolicy`, presenter
  `flightBooking()`, `duffel_booking_reference` column, `DUFFEL_PAYMENT_TYPE`
  config (default `balance`), manager `isPreview()` (search controller
  refactored onto it), Fake extensions (`expires_at`, `fail_create_order`),
  shared `FlightSliceSummary` component + flight types in `marketplace.ts`,
  `action-required` status badge. Search page Book buttons now live
  (guests routed to login). Tests: `CustomerFlightBookingTest` (9 new; suite
  183 passed). Types/build/pint/vp-check clean on touched files; PHPStan
  clean on new PHP (only the 6 pre-existing presenter errors remain).
  Live test-mode order creation verified against Duffel (PNR issued).
- Remaining Phase 3: step 5 provider-assisted booking (reuse the service
  with provider/client association + policy), step 6 status sync
  (webhooks/lazy re-fetch, cancellation UI), and — before live money moves —
  customer payment collection + the §14 #7 balance-vs-payments decision.

### 2026-12-06 (later) — Phase 3 steps 5–6 built ("Start")

- Provider-assisted booking (service `bookForProvider` over a shared
  `performBooking` core; provider search/book/list/detail; shared
  `FlightPassengerForm` + `FlightBookingDetailCard` +
  `FlightBookingActions` components; customer pages refactored onto them),
  cancellation with refund recording, lazy sync, and the Duffel webhook
  receiver + `SyncFlightBookingStatus` job — all detailed in the Phase 3
  section above. Search now caps rendered offers at 50. Tests:
  `ProviderFlightBookingTest` + `DuffelWebhookTest` (12 new; suite 195
  passed). Types/build/pint/vp-check clean on touched files; PHPStan clean
  on all new/touched backend files (presenter keeps only its 6 pre-existing
  errors). Caught in testing: test-helper webhook header missing `t=`
  (controller was correct), decimal float-vs-string assertion.
- Phase 3 buildable work is now complete except the live-money gates:
  customer payment collection, §14 #7 decision + live token, Duffel
  webhook subscription creation, hotels (§14 #6).

### 2026-12-06 (later) — owner decisions recorded; implementation plan created

- Everything committed and pushed as `197c2bc` (195 tests green at commit).
- Owner decisions: #1 multi-currency incl. NGN; #2 complete payouts;
  #3 no auto-refund (closed, nothing to build); #4 build chat attachments;
  #6 hotels later; #7 Duffel Payments (not Paystack) for flights.
  Recorded in the decision register above and in the new
  [`IMPLEMENTATION-PLAN.md`](./IMPLEMENTATION-PLAN.md) (Phases A–F with
  tasks, dependencies, acceptance criteria, and a 4-week schedule;
  Duffel Payments enablement is the day-1 external critical path).
  No code changed in this session beyond docs. Next build step: Phase 1.
  Plan later restructured (owner request) from lettered phases/weeks into
  numbered Phases 1–7 with numbered tasks.

### 2026-12-06 (later) — Implementation Phase 1 built (multi-currency)

- `config/payments.php`: `default_currency` (env `PAYMENT_DEFAULT_CURRENCY`,
  default **NGN**) + `currencies` [NGN, USD, GBP, EUR, ZAR, KES, GHS];
  `App\Support\Currencies` helper (supported/default/normalize/rule).
- All backend GBP defaults replaced (PaymentService now
  `?string $currency = null` → config default; presenter/purchase/
  appointment/flight fallbacks → `Currencies::defaultCode()`). Provider
  listing create+edit, consultation-type creation, and quote creation
  accept a validated supported currency (upper-case normalised) with
  currency selects in all three forms (server-supplied list).
- Commission totals are now grouped per currency (controller + page;
  mixed-currency sums eliminated). Existing GBP rows/data untouched;
  factories/seeder/mock sample data keep GBP as fixtures/labelled samples.
- Tests: `MultiCurrencyTest` (9 new; suite 204 passed) — NGN default,
  Paystack payload currency, USD listing, EUR consultation, quote NGN +
  unsupported rejection, per-currency commission totals. Also fixed a
  latent 500 in quote sending when a provider has no profile.
- PHPStan clean on touched backend (one pre-existing PaymentService:178
  `identical.alwaysTrue` error is untouched WIP debt, tracked under
  Phase 5.4 alongside the presenter errors). Types/build/pint clean.
- Next: Phase 2 (payouts). Owner action still pending in parallel:
  Duffel Payments enablement request (Phase 3 prerequisite).

### 2026-12-06 (later) — Implementation Phase 2 built (payouts)

- `PayoutService`: per-provider/per-currency balances (succeeded payments
  − recorded commission − paid payouts − pending reservations; refunded
  payments/reversed commissions excluded), `createPayout` inside a
  transaction with the provider row locked (over-payout rejected),
  `markPaid` (reference + paid_at) / `markFailed` lifecycle.
- Admin `/admin/payouts`: balances table, create-payout form, history with
  mark-paid (bank reference) / mark-failed actions; `PayoutPolicy`
  (admin-only) + audit logging; nav entry added. Provider `/provider/payouts`:
  read-only balance cards + history (own accounts only); nav entry added.
- Tests: `PayoutTest` (8 new; suite 212 passed) — earnings math, refund
  exclusion, per-currency isolation, pending reservation/release,
  settle-once, over-payout rejection, admin-only mutations, provider scoping.
  PHPStan clean on new backend (presenter keeps only its 6 pre-existing errors).
- Next: Phase 3 (Duffel Payments) — research task 3.0 first; owner action
  (Duffel Payments enablement + live token path) still pending in parallel.

### 2026-12-06 (later) — Implementation Phase 3 built (Duffel Payments)

- Research (3.0): Duffel Cards flow verified against live docs + test API —
  server creates component client key (`POST /identity/component_client_keys`,
  201 with test token, no prior approval needed in test mode) → browser
  `@duffel/components` `DuffelCardForm` captures the card client-side →
  `createThreeDSecureSession(clientKey, cardId, offerId, [], true)` resolves
  `ready_for_payment` (challenge modal handled by the library) → order with
  `payments:[{type:'card', currency, amount, three_d_secure_session_id}]`.
  Production use requires Duffel approval (owner action, Phase 6 gates).
- Gateway: `createComponentClientKey()` on contract + Duffel (real) + Fake;
  Fake gains `card_outcome` (authorised/declined/requires_action).
- Booking: `payment_type` now defaults to **card** (balance path retained);
  service requires a 3DS session id in card mode (validation, no row),
  declined ⇒ `failed` row, authentication-required errors ⇒
  `action-required` row (session id + card brand/last4 stored; no PAN ever
  touches our server). Migration adds session/card-meta columns.
- UI: shared `FlightPassengerForm` renders Duffel's card form in card mode
  (capture → 3DS → auto-submit with hidden session fields); detail card
  shows "Paid by card". New dependency: `@duffel/components` 3.17.1.
- Tests: `DuffelPaymentsTest` (5) + gateway client-key/card-payload tests;
  existing booking tests pinned to balance mode. Suite 219 passed;
  types/build/pint/phpstan clean on touched code.
- Still external: Duffel approval for card payments + live token (Phase 6);
  in-browser test-card checkout is the remaining manual verification
  (test cards: 4242… challenge required, 4111110116638870 no challenge,
  name "Declined" declines — Duffel Airways offers only).

### 2026-12-06 (later) — Implementation Phase 4 built (secure attachments)

- `attachments` table/model/factory (morph to Message|CaseMilestone,
  private `local` disk, ≤10MB, allow-listed mimes via
  `AttachmentService::validationRules()`), `AttachmentPolicy`
  (message participants / order customer / provider members / admin).
- Chat: message send accepts optional file (file-only messages allowed;
  body column stores ''), real-time broadcast + thread presenter include
  attachment chips, composer Paperclip picker in both workspaces;
  conversation preview falls back to attachment name.
- Milestones: provider upload endpoint + per-milestone attach form;
  customers see/download chips in the progress timeline.
- Downloads: authorised streamed route (`/attachments/{id}/download`,
  `?inline=1` image previews); admin message-attachment downloads are
  audit-logged. Tests: `AttachmentTest` (7 new; suite 226 passed).
  Types/build/pint/phpstan clean on touched code (presenter back to its
  6 pre-existing errors). Retention default: files live with their
  message/milestone; account-deletion cleanup not yet wired (Phase 4.5
  note in plan — follow-up when account deletion is exercised).

### 2026-12-06 (later) — Implementation Phase 5 built (polish bundle)

- 5.1 Case exports: `OrderExportController` CSV (order, milestones,
  notes, payments) at customer/provider/admin routes; staff copies
  include internal material, customer copies exclude internal
  milestones/notes. Export + Print buttons on provider order detail,
  Export on customer order detail. Tests: `CaseExportTest`.
- 5.2 Appointment reminders: `appointments:send-reminders` hourly +
  `reminder_sent_at` column; 24h window, idempotent. Tests in
  `AppointmentRemindersTest`.
- 5.3 Customer dashboard: stats are now DB aggregates (active services,
  true upcoming count, single-query unread count); orders board loads
  latest 20 (active order still resolved by status query).
- 5.4 PHPStan: presenter nullsafe errors fixed via type-safe `value()`
  lookups; redundant always-true status check removed in PaymentService;
  fputcsv/I-inquiry issues fixed along the way. Presenter + PaymentService
  now report **0 errors** (was 7).
- 5.5 Admin nav split: `/admin/categories` (categories only, links onward)
  and `/admin/workflow-templates` (shared extracted section component);
  distinct-page test added.
- 5.6 Dead mock code removed: `BoardingPassCard`, `FlightRouteVisual`,
  `mockFlightOffers`, `mockClients`, and the `FlightOffer` mock type.
- 5.7 Flight search: cheapest-first sort + server-side non-stop /
  max-price / airline filters (still capped at 50); tests updated/added.
- Suite 235 passed; types/build/pint/vp-check clean; PHPStan clean on all
  touched backend files.

### 2026-12-06 (later) — Implementation Phase 6 code prep done

- Cancelled-order sync verified against the live Duffel test API: a test
  order was cancelled through the gateway (full refund quoted) and the
  returned order carries `cancelled_at` (our mapping keys off exactly
  that) — sync now also parses Duffel's timestamp instead of local now.
- `duffel:subscribe-webhooks` command + `FlightGateway::createWebhookSubscription`
  (real + Fake); `DUFFEL_WEBHOOK_URL` config/env added. Tested
  (`DuffelWebhookSubscriptionTest`).
- [`DEPLOYMENT.md`](./DEPLOYMENT.md) runbook: first deploy, full env
  checklist, Supervisor queue/Reverb workers, scheduler cron, backup/
  restore drill, release steps, monitoring minimums, Paystack + Duffel
  go-live sequences.
- env() audit: no env() calls outside config files (config-cache safe).
- Suite 239 passed. Remaining Phase 6 items are owner/external:
  Duffel card approval + live tokens, creating the webhook subscription,
  Paystack live smoke test, server/DNS/TLS setup, mail + error-reporting
  provider choices (#10).

### 2026-12-06 (later) — Resend mail + Sentry wired; hotel design ready

- Owner added `RESEND_API_KEY` to `.env` (no Sentry DSN was present).
  Installed `resend/resend-laravel` + `sentry/sentry-laravel`; published
  `config/resend.php` + `config/sentry.php`; local `.env` now
  `MAIL_MAILER=resend`. Live smoke: test send to `delivered@resend.dev`
  accepted. Tests: `ResendMailTest` (transport resolves; Sentry config
  env-driven) — suite 241 passed. **Owner remaining:** verify a sending
  domain in Resend and set `MAIL_FROM_ADDRESS` to it (placeholder
  `hello@example.com` will be rejected); add `SENTRY_LARAVEL_DSN` to
  activate error reporting (`php artisan sentry:test` to verify).
- Hotel design: [`HOTELS-DESIGN.md`](./HOTELS-DESIGN.md) — Duffel Stays
  recommended (verified flow: `POST /stays/search` by lat/lng+radius →
  fetch-all-rates → quote → booking; same gateway/3DS patterns as
  flights), `hotel_bookings` model sketch, curated-coordinates location
  search for launch markets, build tasks 7.0–7.7. Awaits owner provider
  confirmation + Stays access request in the Duffel dashboard.

### 2026-12-06 (later) — Phase 7 hotels built (Duffel Stays)

- Spike: live test-API search returned 403 "feature not enabled" —
  **Stays access must be requested from Duffel sales (owner)**. Build
  proceeded against Fake + Http::fake tests from the verified docs shapes.
- `StayGateway` contract + `DuffelStaysGateway` + `FakeStayGateway` +
  `StayGatewayManager` (shared `DuffelApiClient` trait extracted from the
  flights gateway); config/stays.php curated destinations (8 launch
  markets) for coordinate search.
- `hotel_bookings` model/migration/factory/policy/presenter mirroring
  flights; `HotelBookingService` (quote re-fetch + expiry, card/balance,
  failed/action-required persistence, cancel with refunds, sync with
  gateway cancelled_at parsing).
- UI: public `/stays` search + rates pages (cancellation timelines shown),
  customer + provider stay booking (shared `StayGuestForm` + extracted
  `DuffelCardPayment`), detail pages (shared card + generalised actions),
  hotel sections on both bookings lists, flights-page hotels card now
  links to real search. Webhooks dispatch `SyncHotelBookingStatus` for
  `booking.*`/`stays.*` events.
- Tests: `StayGatewayTest` + `HotelBookingTest` (11 new; suite 252 passed).
  Types/build/pint/phpstan/vp-check clean on touched code.
- **Pending live verification once access lands:** test-mode
  search→rates→quote→booking (card + balance shapes), cancellation
  endpoint behaviour, webhook event names for stays.

### 2026-12-06 (later) — Prototype/preview labelling removed (owner request)

- Removed all travel "Preview fares/fare" badges and the `preview` prop
  plumbing (search, rates, flight/stay book pages) plus both managers'
  `isPreview()` helpers. Deleted the unused `PrototypePlaceholder`
  component and fixed stale "prototype" copy on the consultation booking
  page. Travel results are no longer labelled by driver/token mode —
  note the Fake/test-token results are therefore indistinguishable in
  the UI until live credentials are in use. Follow-up same day: the top
  "Prototype preview — dummy data only" banner component (public/
  workspace/auth layouts) and the public footer prototype line were
  also removed entirely.

## Next steps for the following agent (in order)

Follow [`IMPLEMENTATION-PLAN.md`](./IMPLEMENTATION-PLAN.md) — it is now the
plan of record (owner decisions of 2026-12-06 recorded there and above):

1. **Owner, day 1 (external):** submit Duffel Payments enablement request
   (Phase 3 critical path) while dev proceeds.
2. ✅ **Phase 1 — multi-currency** (done 2026-12-06, committed `0e93de8`).
3. ✅ **Phase 2 — payouts completion** (built 2026-12-06, uncommitted).
4. ✅ **Phase 3 — Duffel Payments flights** (built 2026-12-06, committed
   `3c28ecf`; live use still gated on Duffel approval + live token — Phase 6).
5. ✅ **Phase 4 — chat/milestone attachments** (built 2026-12-06, uncommitted).
6. ✅ **Phase 5 — polish bundle** (built 2026-12-06, uncommitted).
7. 🟡 **Phase 6 — live gates + ops**: code prep done 2026-12-06 (webhook
   subscription command, DEPLOYMENT.md runbook, cancelled-order sync
   live-verified). Remaining are owner/external: Duffel card approval +
   live tokens, creating the webhook subscription + secret, Paystack live
   smoke test, server setup per runbook, mail/error-reporting choices.
   Hotels (Phase 7) built 2026-12-06 against fakes — live verification
   pending Duffel Stays access (owner: request from Duffel sales).

Committed baseline: `6124553` pushed 2026-12-06 (Resend/Sentry + hotel
design); Phase 7 hotels built on top, uncommitted, 252 tests. Run the
suite + `npm run build` before new work. All plan phases (1–7) are now
built; remaining work is the Phase 6 live gates (owner/external).
