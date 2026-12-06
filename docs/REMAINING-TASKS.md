# Remaining tasks (saved backlog)

Saved verbatim from the project owner's paste on 2026-12-06 for later
reference. **Do not edit the task text below** — progress against it lives in
[`PROGRESS-TRACKER.md`](./PROGRESS-TRACKER.md), which must be updated after
every change session so the next agent knows where to start.

---

1. Phase 1 loose ends (nothing blocking, but real gaps)
   Area What's missing Status
   Availability management Providers can only view availability rules on /provider/appointments; there are no routes/forms to add or edit weekly or specific-date rules ❌
   Appointment lifecycle Customers cannot cancel or request a reschedule; providers can't actually reschedule (only set a status); no meeting-link field (meeting_details exists but has no UI/route) ❌
   Workflow templates Providers can't create/edit templates or apply one to an existing case. Admin has a read-only "Categories & workflow templates" page (both nav entries render the same page); no create/edit for either 🟡
   Support & reporting Only admins can view/reply to support cases. Customers/providers have no way to open a case or report a message/conversation. No audited admin conversation access ❌
   Provider notifications Only /customer/notifications exists. Provider bell points to messages. AppointmentBooked notification is never sent 🟡
   Account suspension Admin can set a user to suspended, but nothing checks status at login or on requests — suspended users can still use the app ❌
   Notification preferences No settings UI for email/in-app preferences (PRD 8.1) ❌
   Direct purchase Every order goes inquiry → quote; there's no "buy this fixed-price listing now" path 🟡
   Discovery filters Services filter by q/category/destination/pricing; provider type, language, and availability filters are absent 🟡
   Pagination Most list endpoints use ->get() instead of pagination (SDD NFR) 🟡
   Attachments in chat/milestones Deferred by the PRD until document rules exist (correctly not built) 🔒
   Realtime messaging is wired (Reverb + private channels + MessageSent), and admin/listing/provider/order/support/audit tools exist.
2. Phase 2 — Service transactions & operations (current phase)
   Payments (mostly done)

- ✅ Gateway abstraction (Paystack/Flutterwave/Fake), checkout for paid consultations and accepted quotes, webhook + callback verification, refunds, commission recording, admin payment list, admin refunds, hold expiry.
- ❌ Currency blocker: the app is entirely GBP, and Paystack does not support GBP. Live checkout will fail until the launch currency is decided.
- ❌ Payment notifications (success, failure, refund) are not sent.
- ❌ Commission reversal on refund, and no admin view of commission records.
- ❌ Provider payouts: payout_records table/model/factory exist, but no rules, service, or UI. Blocked on the commercial model decision.
  Reviews & moderation ❌
- Nothing built: no reviews model/migration, no post-completion invite, no provider response, no reporting, no admin moderation queue, no rating display.
  Expanded workflow templates & case reporting ❌
- Only seeded templates exist; no provider authoring, no case reports/exports.
  Secure attachments 🔒
- No model, storage, access policy, or retention rules. Correctly blocked until document handling rules are approved.

3. Phase 3 — Travel booking (not started)
   All three pages are labeled prototypes backed by mockFlightOffers / mockClients:

- public/flights.tsx simulates search latency against mock offers.
- customer/bookings.tsx and provider/bookings.tsx are mock placeholders.
  To implement:
- Duffel adapter (no Duffel package/code yet), flight search, booking creation, status sync
- flight_bookings / hotel_bookings models + migrations, dual references (internal + external)
- Customer direct booking checkout
- Provider-assisted booking with client association and permission checks
- Hotel provider selection, then hotel search/booking
- Booking cancellation, change, and support information
- Booking status states: pending, confirmed, failed, cancelled, action-required

4. Later phase

- Voice/video calling evaluation (explicitly out of MVP) and calendar integrations.

5. Cross-cutting / architecture / ops

- API contract: the SDD describes a JSON /api/* contract; the app is entirely Inertia web routes. That's a legitimate same-origin choice, but there is no public/mobile API if one is ever needed.
- Deployment/ops: queue worker, scheduler (now required for appointments:expire-unpaid), Reverb process, MySQL backups/restore, monitoring/error reporting, HTTPS, production mail provider.
- Accessibility: standard pending launch-market selection.
- Audit coverage: admin/account/payment actions are logged; message-access auditing doesn't exist because admin message access doesn't exist.

6. Decisions blocking implementation (SDD §14)
1. Launch country/market and currency (also fixes the Paystack mismatch)
1. Who collects payments + commission/payout settlement model
1. Refund, cancellation, no-show, dispute policies
1. Document types and retention/access rules (unblocks attachments)
1. Provider verification checks (affects public profile wording)
1. Hotel provider selection
1. Duffel commercial/payment arrangement
1. Team role permission matrix
1. Meeting-link provider, free-consultation limits
1. Email delivery provider, VPS sizing/backup policy
   Suggested next order
1. Decide market/currency → then validate live Paystack.
1. Notification coverage (payment outcomes, appointment reminders) — classes and queue are already there.
1. Appointment lifecycle + availability management (cancel/reschedule, meeting link, CRUD rules).
1. Support & reporting for customers/providers + provider notifications page + suspension enforcement.
1. Reviews & moderation (fully unblocked Phase 2 work).
1. Payouts once the commercial model is decided.
1. Attachments once document rules are approved.
1. Phase 3 travel booking after Phase 2 is complete.
