<?php

namespace App\Support\Flights;

use Illuminate\Support\Str;
use Locale;
use Throwable;

/**
 * Curated catalogue behind the flight place pickers (config/airports.php).
 *
 * Places are always normalised to one shape —
 *   ['type', 'code', 'name', 'city', 'country', 'country_code', 'label']
 * — where `code` is the 3-letter IATA code submitted to Duffel and
 * `label` is the human-readable "City, Country - Airport Name (CODE)"
 * the picker displays, e.g. "Accra, Ghana - Kotoka Airport (ACC)".
 * DuffelGateway normalises live suggestions into the same shape.
 */
class AirportCatalogue
{
    /**
     * Search by city, country, airport name or IATA code (typing
     * "Ghana" lists every Ghanaian airport in the catalogue).
     *
     * @return array<int, array<string, mixed>>
     */
    public function search(string $query, int $limit = 8): array
    {
        $needle = Str::lower(trim($query));

        if ($needle === '') {
            return [];
        }

        $scored = [];

        foreach ($this->places() as $index => $place) {
            $code = Str::lower((string) $place['code']);
            $name = Str::lower((string) $place['name']);
            $city = Str::lower((string) ($place['city'] ?? ''));
            $country = Str::lower((string) ($place['country'] ?? ''));
            $countryCode = Str::lower((string) ($place['country_code'] ?? ''));

            $score = match (true) {
                $needle === $code => 100,
                str_starts_with($code, $needle) => 80,
                str_starts_with($city, $needle) => 70,
                str_starts_with($name, $needle) => 60,
                str_starts_with($country, $needle) || $needle === $countryCode => 50,
                str_contains("{$code} {$name} {$city} {$country} {$countryCode}", $needle) => 20,
                default => 0,
            };

            if ($score > 0) {
                $scored[] = ['score' => $score, 'index' => $index, 'place' => $this->normalize($place)];
            }
        }

        usort($scored, fn (array $a, array $b): int => $b['score'] <=> $a['score']
            ?: strcmp((string) $a['place']['label'], (string) $b['place']['label'])
            ?: $a['index'] <=> $b['index']);

        return array_map(
            fn (array $entry): array => $entry['place'],
            array_slice($scored, 0, max(1, $limit)),
        );
    }

    /**
     * @return array<string, mixed>|null
     */
    public function findByCode(string $code): ?array
    {
        $code = strtoupper(trim($code));

        foreach ($this->places() as $place) {
            if (strtoupper((string) $place['code']) === $code) {
                return $this->normalize($place);
            }
        }

        return null;
    }

    /**
     * Normalize any raw place attributes into the shared picker shape.
     *
     * @param  array<string, mixed>  $attributes
     * @return array<string, mixed>
     */
    public static function normalize(array $attributes): array
    {
        $type = (string) ($attributes['type'] ?? 'airport');
        $code = strtoupper((string) ($attributes['code'] ?? ''));
        $name = (string) ($attributes['name'] ?? $code);
        $city = isset($attributes['city']) && $attributes['city'] !== ''
            ? (string) $attributes['city']
            : ($type === 'city' ? $name : null);
        $countryCode = isset($attributes['country_code']) && $attributes['country_code'] !== ''
            ? strtoupper((string) $attributes['country_code'])
            : null;
        $country = isset($attributes['country']) && $attributes['country'] !== ''
            ? (string) $attributes['country']
            : self::countryNameForCode($countryCode);

        $place = [
            'type' => $type,
            'code' => $code,
            'name' => $name,
            'city' => $city,
            'country' => $country,
            'country_code' => $countryCode,
        ];

        $place['label'] = self::labelFor($place);

        return $place;
    }

    /**
     * "Accra, Ghana - Kotoka Airport (ACC)"; cities (e.g. Duffel city
     * code LON) read "London, United Kingdom - All airports (LON)".
     *
     * @param  array<string, mixed>  $place
     */
    public static function labelFor(array $place): string
    {
        $city = $place['city'] ?? $place['name'] ?? '';
        $country = $place['country'] ?? $place['country_code'] ?? null;
        $heading = $city !== '' ? (string) $city : (string) ($place['name'] ?? '');
        $heading .= $country ? ', '.(string) $country : '';

        $detail = ($place['type'] ?? 'airport') === 'city'
            ? 'All airports'
            : (string) ($place['name'] ?? '');

        return trim("{$heading} - {$detail} ({$place['code']})");
    }

    /**
     * Display country name for an ISO code via intl (e.g. GH -> Ghana),
     * falling back to the code itself when intl is unavailable.
     */
    public static function countryNameForCode(?string $countryCode): ?string
    {
        if ($countryCode === null || $countryCode === '' || ! class_exists(Locale::class)) {
            return $countryCode;
        }

        try {
            $name = Locale::getDisplayRegion('-'.strtoupper($countryCode), 'en');
        } catch (Throwable) {
            return strtoupper($countryCode);
        }

        return is_string($name) && $name !== '' ? $name : strtoupper($countryCode);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function places(): array
    {
        $places = (array) config('airports.places', []);

        return array_values(array_filter($places, 'is_array'));
    }
}
