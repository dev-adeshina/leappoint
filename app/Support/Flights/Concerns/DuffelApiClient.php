<?php

namespace App\Support\Flights\Concerns;

use App\Support\Flights\Exceptions\FlightGatewayException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

/**
 * Shared Duffel API (v2) HTTP client for the Flights and Stays gateways.
 */
trait DuffelApiClient
{
    protected ?string $duffelApiKey;

    protected string $duffelBaseUrl;

    protected int $duffelTimeout;

    /**
     * @param  array<string, mixed>  $config
     */
    protected function initDuffelClient(array $config): void
    {
        $this->duffelApiKey = isset($config['api_key']) ? (string) $config['api_key'] : null;
        $this->duffelBaseUrl = rtrim((string) ($config['base_url'] ?? 'https://api.duffel.com'), '/');
        $this->duffelTimeout = (int) ($config['timeout'] ?? 30);
    }

    /**
     * @param  array<string, mixed>|null  $body
     * @return array<string, mixed>
     */
    protected function duffelRequest(string $method, string $path, ?array $body = null): array
    {
        if ($this->duffelApiKey === null || $this->duffelApiKey === '') {
            throw new FlightGatewayException('Duffel API key is not configured.');
        }

        try {
            $pending = Http::withToken($this->duffelApiKey)
                ->withHeader('Duffel-Version', 'v2')
                ->acceptJson()
                ->timeout($this->duffelTimeout);

            $response = $pending->send(
                $method,
                $this->duffelBaseUrl.$path,
                $body === null ? [] : ['json' => $body],
            );
        } catch (ConnectionException $exception) {
            throw new FlightGatewayException(
                'Could not reach Duffel: '.$exception->getMessage(),
                previous: $exception,
            );
        }

        if (! $response->successful()) {
            throw new FlightGatewayException($this->duffelErrorMessage($response));
        }

        $decoded = $response->json();

        return is_array($decoded) ? $decoded : [];
    }

    protected function duffelErrorMessage(Response $response): string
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
