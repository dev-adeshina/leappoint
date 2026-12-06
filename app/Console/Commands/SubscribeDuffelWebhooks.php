<?php

namespace App\Console\Commands;

use App\Support\Flights\Exceptions\FlightGatewayException;
use App\Support\Flights\FlightGatewayManager;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('duffel:subscribe-webhooks {--url= : Webhook URL (defaults to DUFFEL_WEBHOOK_URL)} {--events= : Comma-separated events (defaults to config)}')]
#[Description('Create a Duffel webhook subscription for order events')]
class SubscribeDuffelWebhooks extends Command
{
    /**
     * Register the deployed /webhooks/duffel endpoint with Duffel so
     * order.created / order.updated events queue booking syncs.
     * Run once per environment after deployment (and set
     * DUFFEL_WEBHOOK_SECRET to the secret shown for the subscription).
     */
    public function handle(FlightGatewayManager $flights): int
    {
        $url = (string) ($this->option('url') ?: config('duffel.webhook_url', ''));

        if ($url === '') {
            $this->error('No webhook URL configured. Pass --url= or set DUFFEL_WEBHOOK_URL.');

            return self::FAILURE;
        }

        $eventsOption = (string) ($this->option('events') ?? '');
        $events = $eventsOption !== ''
            ? array_values(array_filter(array_map('trim', explode(',', $eventsOption))))
            : (array) config('duffel.webhook_events', []);

        try {
            $subscription = $flights->driver()->createWebhookSubscription($url, $events);
        } catch (FlightGatewayException $exception) {
            $this->error('Duffel webhook subscription failed: '.$exception->getMessage());

            return self::FAILURE;
        }

        $this->info('Duffel webhook subscription created.');
        $this->line('ID:      '.($subscription['id'] ?? '(unknown)'));
        $this->line('URL:     '.$subscription['url']);
        $this->line('Events:  '.implode(', ', $subscription['events']));
        $this->line('Next: set DUFFEL_WEBHOOK_SECRET from the Duffel dashboard subscription settings.');

        return self::SUCCESS;
    }
}
