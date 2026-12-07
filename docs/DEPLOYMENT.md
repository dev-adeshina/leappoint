# Deployment runbook (Phase 6)

Production go-live for Leappoint. Owner-gated items (live payment keys,
Duffel card approval — §14 #10) are marked
**[OWNER]**; everything else is dev/ops work.

## 1. Server prerequisites

- PHP 8.5+ (with `pdo_mysql`, `mbstring`, `xml`, `curl`, `zip`, `bcmath`,
  `intl`, `gd` for image uploads), Composer 2, MySQL 8, Nginx + PHP-FPM,
  Supervisor, cron. Node.js only if building assets on the server
  (otherwise deploy the built `public/build` from CI/local `npm run build`).
- TLS certificate (e.g. Let's Encrypt) — HTTPS is required for Duffel
  webhooks and payment callbacks.

## 2. First deploy

```bash
git clone https://github.com/dev-adeshina/leappoint.git /var/www/leappoint
cd /var/www/leappoint
composer install --no-dev --optimize-autoloader
cp .env.example .env   # then fill §3 values
php artisan key:generate
php artisan migrate --force
php artisan storage:link
npm ci && npm run build   # or copy a prebuilt public/build
php artisan config:cache && php artisan route:cache && php artisan view:cache
```

Web root: `public/`. Database/session/cache/queue all default to the
`database` driver in `.env.example`, so a single MySQL instance suffices.

## 3. Environment checklist

| Variable | Production value / notes |
|----------|--------------------------|
| `APP_ENV` / `APP_DEBUG` | `production` / `false` |
| `APP_URL` | `https://<domain>` (must match the public URL — webhooks/callbacks derive from it) |
| `DB_*` | Production MySQL credentials |
| `SESSION_DRIVER`, `CACHE_STORE`, `QUEUE_CONNECTION` | `database` (defaults) |
| `BROADCAST_CONNECTION` | `reverb` |
| `REVERB_*` | App id/key/secret/host/port from `php artisan reverb:start` requirements; host = public domain |
| `FILESYSTEM_DISK` | `local` (attachments live on the private disk — see §6 backups) |
| `MAIL_MAILER` / `RESEND_API_KEY` | `resend` + Resend API key (wired 2026-12-06; test send verified). `MAIL_FROM_ADDRESS` **must be on a Resend-verified domain** — the placeholder `hello@example.com` will be rejected by Resend until a real domain is verified and set here. Local/testing stay optional: `log` locally (messages incl. verify/reset links land in `storage/logs/laravel.log`), `array` in tests (forced in `phpunit.xml`) — see `.env.example`. Pre-launch real sends to the Resend account owner only: from `onboarding@resend.dev`. |
| `SENTRY_LARAVEL_DSN` | **[OWNER]** Sentry DSN activates error reporting (package wired, inactive until set). |
| `PAYMENT_GATEWAY` | `paystack` (consultations/services) — never for flights |
| `PAYSTACK_PUBLIC_KEY` / `PAYSTACK_SECRET_KEY` | **[OWNER]** live keys |
| `PAYMENT_DEFAULT_CURRENCY` | `NGN` |
| `PAYMENT_CALLBACK_URL` | `https://<domain>/payments/callback` |
| `DUFFEL_API_KEY` | **[OWNER]** live token (test token until Duffel approval lands) |
| `DUFFEL_DRIVER` | blank (auto: Duffel when a key exists) |
| `DUFFEL_PAYMENT_TYPE` | `card` |
| `DUFFEL_WEBHOOK_SECRET` | From the Duffel dashboard subscription (see §5) |
| `DUFFEL_WEBHOOK_URL` | `https://<domain>/webhooks/duffel` |

## 4. Background processes (Supervisor)

Three workers must run continuously:

```ini
[program:leappoint-queue]
command=php /var/www/leappoint/artisan queue:work --tries=3 --timeout=90
autostart=true
autorestart=true
user=www-data

[program:leappoint-reverb]
command=php /var/www/leappoint/artisan reverb:start
autostart=true
autorestart=true
user=www-data
```

Scheduler (crontab, every minute — runs `appointments:expire-unpaid`,
hourly `appointments:send-reminders`, and failed-job housekeeping):

```cron
* * * * * cd /var/www/leappoint && php artisan schedule:run >> /dev/null 2>&1
```

Health check: `https://<domain>/up`.

## 5. Payment go-live sequences

**Paystack (consultations/services):**
1. Set live keys + `PAYMENT_GATEWAY=paystack`; `php artisan config:cache`.
2. In the Paystack dashboard: webhook URL
   `https://<domain>/webhooks/payments/paystack`.
3. Smoke test: one small NGN consultation charge + a refund; confirm the
   payment, commission record, and (if refunded) commission reversal.

**Duffel Flights:**
1. **[OWNER]** Get Duffel support approval for card payments; swap in the
   live token; `php artisan config:cache`.
2. Create the webhook subscription from the server:
   `php artisan duffel:subscribe-webhooks`
   (uses `DUFFEL_WEBHOOK_URL` + configured events).
3. Copy the subscription secret from the Duffel dashboard into
   `DUFFEL_WEBHOOK_SECRET`; `php artisan config:cache`.
4. Smoke test: search → book with a real (low-value) card in live mode →
   verify order + PNR here and in Duffel; cancel it and confirm the local
   booking shows cancelled with the refund amount (validates 6.2 sync).

## 6. Backups & restore

Back up daily (and before every release):

- Database: `mysqldump leappoint`
- Files: `storage/app/private` (chat/milestone attachments) and `.env`
  (encrypted/off-server)

Restore drill: create fresh DB → `mysql < dump.sql` → restore
`storage/app/private` → `php artisan config:cache` → hit `/up` → run one
queue job (`php artisan queue:work --once`) to prove workers boot.

## 7. Release updates

```bash
cd /var/www/leappoint
git pull
composer install --no-dev --optimize-autoloader
php artisan migrate --force
npm run build            # if frontend changed (or deploy built assets)
php artisan config:cache && php artisan route:cache && php artisan view:cache
supervisorctl restart leappoint-queue leappoint-reverb
```

## 8. Monitoring (minimum)

- `php artisan queue:failed` daily (or alert on failed jobs table growth)
- `storage/logs/laravel.log` rotation (configured via `LOG_CHANNEL`)
- Uptime check on `/up`
- Duffel/Paystack dashboard webhook-delivery status after any deploy
  touching `/webhooks/*`
- Sentry: set `SENTRY_LARAVEL_DSN` (package wired 2026-12-06, inactive
  without it); verify with `php artisan sentry:test` after setting.

## 9. Known deferred items

- Hotels (Phase 7) — provider selection pending (§14 #6).
- Automated Paystack Transfers for payouts — admin-managed payouts only
  for now (Phase 2 MVP); automation is a follow-up decision.
- Attachment account-deletion cleanup — files live with their
  message/milestone until that follow-up lands.
