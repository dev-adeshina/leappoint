<?php

use Illuminate\Support\Facades\Mail;

test('resend mailer resolves to a Resend transport', function () {
    config([
        'mail.default' => 'resend',
        'services.resend.key' => 're_test_fake_key',
        'resend.api_key' => 're_test_fake_key',
    ]);

    $transport = Mail::mailer('resend')->getSymfonyTransport();

    expect($transport)->not->toBeNull()
        ->and(class_basename($transport))->toContain('Resend');
});

test('sentry configuration is env driven and inactive without a dsn', function () {
    expect(config('sentry.dsn'))->toBe(env('SENTRY_LARAVEL_DSN', env('SENTRY_DSN')))
        ->and(config('sentry.send_default_pii'))->toBeFalse();
});
