# Implementation plan — decisions of 2026-12-06

This plan supersedes the "Next steps" list in
[`PROGRESS-TRACKER.md`](./PROGRESS-TRACKER.md). The original backlog stays
frozen in [`REMAINING-TASKS.md`](./REMAINING-TASKS.md); progress per task is
recorded in the tracker after every session. Rule for every phase below:
full test suite + `npm run build` green, Pint/PHPStan/types clean on touched
files, tracker updated in the same session, commit only on the owner's go.

## Decisions recorded (owner, 2026-12-06)

| # | Decision | Consequence for the build |
|---|----------|---------------------------|
| 1 | **Multi-currency, incl. NGN** (consultation fees and other payments) | Supported-currency config (NGN default, plus USD/GBP/EUR/ZAR/KES/GHS…); per-record currency already exists on listings/consultations/payments/orders and both gateways pass it through — remove hardcoded GBP defaults, validate against the supported list, expose currency choice in provider forms. Existing GBP rows stay GBP. |
| 2 | **Complete provider payouts** | Platform collects (Paystack); earnings = succeeded payments − recorded commission, tracked **per currency**; admin-managed payouts over the existing `payout_records` lifecycle (pending → paid/failed with gateway reference). |
| 3 | **No auto-refund** | Refunds are admin-initiated/manual only (endpoint already exists). Paid consultation cancellation → no automatic refund (UI already says so; support-case path). Flights: airline refund quote only, via Duffel cancellation. |
| 4 | **Build chat attachments** | Secure attachments for messages + milestones (Phase 4). Defaults ⚠️ (owner may adjust): private disk, provider/customer/admin access by context, admin downloads audit-logged, max 10 MB, pdf/images/office docs, retained while the conversation/order exists and removed on account deletion. |
| 5 | Provider verification checks | Still open; profile wording stays neutral ("approved provider") until decided. Non-blocking. |
| 6 | **Hotels: add later** | Deferred. Placeholder stays; `hotel_bookings` work is Phase 7. |
| 7 | **Duffel Payments for flights — not Paystack** | Flight orders pay via Duffel card payments (`type: card`), collected through Duffel's hosted/JS payment capture (no raw PAN on our servers), with `action-required` reused for 3-D Secure. Paystack stays for consultations/services/orders only. Needs Duffel Payments enabled on the account + a live token before live charging. |
| 8 | Team role permission matrix | Still open; current owner/member model stays. Non-blocking. |
| 9 | Meeting-link provider / free limits | Still open; provider-supplied http(s) meeting URLs (already built) stay the mechanism. Non-blocking. |
| 10 | Email provider / VPS / backups | **Mail: Resend (wired 2026-12-06)** — verify sending domain + set `MAIL_FROM_ADDRESS`. Error reporting: Sentry package wired, needs `SENTRY_LARAVEL_DSN` from owner. VPS/backups in Phase 6 runbook. |

## Phase order

Phases run in number order (a phase may start when its stated dependency is
met). Sizes are relative (S/M/L), not calendar estimates.

1. **Phase 1 — Multi-currency** (§14 #1). Foundation for payments/payouts.
2. **Phase 2 — Payouts completion** (§14 #2). Depends on Phase 1 (per-currency balances).
3. **Phase 3 — Duffel Payments for flights** (§14 #7). Depends on the owner enabling Duffel Payments on the Duffel account (external prerequisite — kick that off as early as possible; the research task 3.0 can start before enablement lands).
4. **Phase 4 — Secure attachments** (§14 #4). Independent of Phases 1–3.
5. **Phase 5 — Polish bundle**. Independent; can be interleaved with any phase.
6. **Phase 6 — Live gates & production ops**. Depends on Phases 1–4 for the token/webhook items.
7. **Phase 7 — Hotels** (§14 #6, later). Depends on provider selection.

## Phase 1 — Multi-currency foundation (S–M) · depends: #1 ✅ — **done 2026-12-06**

- [x] 1.1 `config/payments.php`: `default_currency` (env
      `PAYMENT_DEFAULT_CURRENCY`, default `NGN`) and `currencies` supported
      list (NGN, USD, GBP, EUR, ZAR, KES, GHS). `.env.example` updated.
- [x] 1.2 Replace hardcoded `'GBP'`/defaults in backend: `PaymentService`
      default currency, provider consultation-type + listing creation
      (accept `currency` input), presenter fallbacks, purchase/appointment
      flows. Search targets: `?? 'GBP'` (≈10 sites) — gateways themselves
      already pass currency through (verified).
- [x] 1.3 Provider forms gain a currency select (server-supplied supported
      list) on service + consultation-type creation; prices display via the
      existing currency-aware `formatMoney`.
- [x] 1.4 Frontend audit: replace `'GBP'` fallbacks with the record's currency
      (≈34 occurrences, mostly fallbacks/mock-adjacent; labelled sample data
      may keep GBP).
- [x] 1.5 Seeder (optional): leave demo GBP data as-is (per-row currency already
      supported) unless owner wants NGN demo listings — optional.
- [x] 1.6 Tests: NGN consultation checkout sends `currency: NGN` to Paystack
      (Http::fake); creating a listing/consultation with USD persists it;
      unsupported currency rejected; GBP regression covered.
- **Acceptance:** no non-seeder/non-mock `'GBP'` default remains;
  `PAYMENT_DEFAULT_CURRENCY` drives every default; suite green.

## Phase 2 — Provider payouts completion (M) · depends: Phase 1, #2/#3 ✅ — **done 2026-12-06**

- [x] 2.1 `PayoutService` earnings math: per provider + currency,
      Σ succeeded payments (orders + appointments) − Σ recorded commissions
      − Σ already-paid payouts. Reversed commissions (post-refund) excluded
      automatically via existing reversal. Over-payout rejected.
- [x] 2.2 Admin: `/admin/payouts` — per-provider/currency available balance,
      create payout (amount ≤ available), mark paid (gateway reference +
      `paid_at`) or failed; policy + audit log (matches existing admin
      patterns; reuses `payout_records` pending/paid/failed lifecycle).
- [x] 2.3 Provider: `/provider/payouts` read-only balances + history
      (MVP). "Request payout" button → deferred until #2 follow-up agreed.
- [x] 2.4 Tests: earnings math incl. commission + refund reversal; per-currency
      buckets don't cross-subsidise; double-payout of same balance rejected;
      admin-only mutations; provider sees only own balances.
- **Acceptance:** admin can pay out a provider's NGN balance against recorded
  earnings with a full audit trail; provider sees balances/history.

## Phase 3 — Duffel Payments for flights (M–L) · depends: #7 ✅ (account enablement ⏳ owner) — **done 2026-12-06 (test mode; live gated on enablement + live token, Phase 6)**

- [x] 3.0 Verify current Duffel Payments API shape + test-card flow in test
      mode (research spike): payment creation, 3DS/action-required
      handling, confirmation webhook/return semantics.
- [x] 3.1 Config `payment_type=card`; extend `FlightGateway` with card-payment
      creation/confirmation; `DuffelGateway` implements it; Fake mirrors it
      (authorised / declined / action-required outcomes).
- [x] 3.2 Booking rework: collect card through Duffel's JS/hosted capture
      (no PAN on our servers) → create+confirm Duffel payment → create order.
      Declined card ⇒ booking `failed`; 3DS pending ⇒ booking
      `action-required`, then confirmed via return/webhook sync.
      `FlightBookingService` orchestrates; `action-required` status finally
      gets a producer.
- [x] 3.3 UI: card entry step in the booking form; clear declined/3DS states;
      preview labelling retained until live token.
- [x] 3.4 Tests: authorised test-card booking; declined card → failed booking,
      no Duffel order; action-required → confirmed after confirm step;
      Paystack never involved in flight payment paths (asserted).
- **Acceptance:** test-mode flight paid by Duffel test card end-to-end;
  no card data touches our server logs/storage.

## Phase 4 — Secure attachments (chat + milestones) (M–L) · depends: #4 ✅ (defaults above) — **done 2026-12-06**

- [x] 4.1 `attachments` table/model/factory: morph link to Message or
      CaseMilestone, `uploaded_by_user_id`, disk/path, mime, size, original
      name. Private disk (`local`), stored under `attachments/…`.
- [x] 4.2 Upload endpoints: message attachments (conversation participants
      only) + milestone attachments (provider members of the order's
      account). Validation: ≤10 MB, allow-listed mimes
      (pdf, png, jpg, webp, doc, docx, xls, xlsx, txt).
- [x] 4.3 Authorized download route per context (policy-checked, streamed);
      admin downloads audit-logged like conversation views.
- [x] 4.4 UI: attachment button in the chat composer + file chips with
      download links in bubbles; milestone panel file list + upload.
      Reuse `FlightSliceSummary`-style shared components; mobile thread
      parity in customer/provider messages pages.
- [x] 4.5 Tests: participant/member upload+download; outsider 403; type/size
      rejection; admin download writes audit event; deletion on account
      deletion (observer/job) per default retention.
- **Acceptance:** a client can send a passport-scan PDF in chat and the
  provider can download it in the case; non-participants cannot.

## Phase 5 — Polish bundle (S, parallel-safe) · no dependencies — **done 2026-12-06**

- [x] 5.1 Case reports/exports: provider/admin CSV export per order
      (milestones, statuses, notes — internal notes excluded from customer
      copies) + print-friendly case summary.
- [x] 5.2 Appointment reminders: `appointments:send-reminders` hourly
      command + `reminder_sent_at` column; notifies 24h before confirmed/
      requested appointments via existing notification classes; idempotent.
- [x] 5.3 Dashboard aggregation (tracker 1.10): customer overview stats via
      aggregate queries + recent-5 orders (no all-orders `get()`).
- [x] 5.4 PHPStan: resolve the 8 pre-existing `nullsafe.neverNull` presenter
      errors properly (relation typing/stubs — do not just drop `?->` on
      genuinely nullable FKs).
- [x] 5.5 Admin nav: split Categories and Workflow Templates onto distinct
      pages (shared components; both already CRUD-capable).
- [x] 5.6 Dead-code cleanup: `BoardingPassCard` + mock flight/client data are
      now unused by pages — remove or repurpose; retire the mock
      `FlightOffer` type if orphaned.
- [x] 5.7 Flight search refinements: cheapest-first sort + non-stop/max-price
      filters (server-side over normalised offers; results already capped
      at 50).

## Phase 6 — Live gates & production ops (owner-led)

**Code prep done 2026-12-06:** `duffel:subscribe-webhooks` command +
gateway method (fake-tested), cancelled-order sync verified live against
the Duffel test API (`cancelled_at` mapping correct), deployment runbook
at [`DEPLOYMENT.md`](./DEPLOYMENT.md). Remaining below are owner/external
actions (live keys, Duffel approval, webhook creation, server setup,
mail/error-reporting provider choice).

- [ ] 6.1 Live Paystack keys → smoke-test NGN (+one legacy GBP) charge and
      refund against production config.
- [ ] 6.2 Live Duffel token; create webhook subscription
      (`order.created`, `order.updated`,
      `order.airline_initiated_change_detected`) at the public URL; set
      `DUFFEL_WEBHOOK_SECRET`; verify sync mapping against a live cancelled
      test order (today's mapping keys off order `status=cancelled`).
- [ ] 6.3 Ops checklist: queue worker + scheduler cron
      (`appointments:expire-unpaid`, reminders, sync jobs), Reverb process,
      HTTPS, production mail provider (#10), MySQL backups/restore drill,
      error reporting, deploy runbook. Accessibility pass against launch
      market (#1 currency ≠ market; wording check still open under #5).

## Phase 7 — Hotels (later) · depends: #6 provider selection — **built 2026-12-06 (live verification pending Stays access)**

Design complete 2026-12-06: see [`HOTELS-DESIGN.md`](./HOTELS-DESIGN.md)
(recommends Duffel Stays; tasks 7.0–7.7 there supersede 7.2–7.4 below
once the owner approves the provider).

- [ ] 7.1 Select the hotel provider (owner decision #6) — Duffel Stays recommended in HOTELS-DESIGN.md.
- [ ] 7.2 `hotel_bookings` model/migration mirroring `flight_bookings`
      (dual internal/external references, same status set).
- [ ] 7.3 Hotel search adapter behind the same gateway pattern, wired into
      the existing hotels entry points (public page + both bookings pages).
- [ ] 7.4 Booking creation (customer direct, then provider-assisted),
      cancellation, and status sync — mirroring flight steps 4–6.
- **Acceptance:** hotels are searchable/bookable end-to-end with the same
  guarantees as flights; nothing hotel-related launches before 7.1.

## Tracking

- This file is the plan; [`PROGRESS-TRACKER.md`](./PROGRESS-TRACKER.md)
  records per-task ✅/🟡/⬜ progress and is updated every session.
- [`REMAINING-TASKS.md`](./REMAINING-TASKS.md) stays frozen as the original
  backlog for reference.
