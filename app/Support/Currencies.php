<?php

namespace App\Support;

use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\In;

/**
 * Supported payment currencies (config/payments.php) and the default
 * applied when a record does not specify one.
 */
class Currencies
{
    /**
     * @return array<int, string>
     */
    public static function supported(): array
    {
        $currencies = config('payments.currencies', ['NGN']);

        return is_array($currencies) && $currencies !== []
            ? array_values($currencies)
            : ['NGN'];
    }

    public static function defaultCode(): string
    {
        $default = strtoupper((string) config('payments.default_currency', 'NGN'));

        return in_array($default, self::supported(), true)
            ? $default
            : self::supported()[0];
    }

    /**
     * Validation rule for a currency field (values are normalised to
     * upper case before validation by the controllers).
     */
    public static function rule(): In
    {
        return Rule::in(self::supported());
    }

    /**
     * Normalise a submitted/stored currency to a supported upper-case
     * code, falling back to the configured default.
     */
    public static function normalize(?string $currency): string
    {
        if ($currency === null || $currency === '') {
            return self::defaultCode();
        }

        $code = strtoupper($currency);

        return in_array($code, self::supported(), true)
            ? $code
            : self::defaultCode();
    }
}
