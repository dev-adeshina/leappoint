<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property string $role
 * @property string|null $account_intent
 * @property string $status
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'email', 'password', 'role', 'account_intent', 'status', 'notification_preferences'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable;

    public const ROLE_CUSTOMER = 'customer';

    public const ROLE_ADMIN = 'admin';

    public const INTENT_CUSTOMER = 'customer';

    public const INTENT_PROVIDER = 'provider';

    public const STATUS_ACTIVE = 'active';

    public const STATUS_SUSPENDED = 'suspended';

    public function hasAdminRole(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    /**
     * Whether this account may act as an administrator. Carrying the admin
     * role is not enough when an email allowlist is configured
     * (config/admin.php): only listed emails are treated as admins by
     * middleware, policies and post-login routing. An empty allowlist
     * falls back to role-only admins (local/demo seeding).
     */
    public function isAdmin(): bool
    {
        if (! $this->hasAdminRole()) {
            return false;
        }

        $allowedEmails = array_map(
            fn (mixed $email): string => strtolower(trim((string) $email)),
            (array) config('admin.emails', []),
        );

        return $allowedEmails === []
            || in_array(Str::lower($this->email), $allowedEmails, true);
    }

    public function isCustomer(): bool
    {
        return $this->role === self::ROLE_CUSTOMER;
    }

    /**
     * Whether the account registered through the provider sign-up (or
     * otherwise recorded provider intent), even if no provider
     * application has been submitted or approved yet.
     */
    public function hasProviderIntent(): bool
    {
        return $this->account_intent === self::INTENT_PROVIDER;
    }

    /**
     * Whether the user has a provider application awaiting review.
     */
    public function hasPendingProviderApplication(): bool
    {
        return $this->providerApplications()
            ->where('status', ProviderApplication::STATUS_PENDING)
            ->exists();
    }

    public function isActive(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    /**
     * Provider accounts this user owns.
     *
     * @return HasMany<ProviderAccount, $this>
     */
    public function ownedProviderAccounts(): HasMany
    {
        return $this->hasMany(ProviderAccount::class, 'owner_user_id');
    }

    /**
     * @return HasMany<ProviderMember, $this>
     */
    public function providerMemberships(): HasMany
    {
        return $this->hasMany(ProviderMember::class);
    }

    /**
     * @return HasMany<ProviderApplication, $this>
     */
    public function providerApplications(): HasMany
    {
        return $this->hasMany(ProviderApplication::class, 'applicant_user_id');
    }

    /**
     * Service orders placed by this user as a customer.
     *
     * @return HasMany<ServiceOrder, $this>
     */
    public function serviceOrders(): HasMany
    {
        return $this->hasMany(ServiceOrder::class, 'customer_user_id');
    }

    /**
     * Whether the user wants notifications on a channel ("email" or "in_app").
     * Missing preferences default to on.
     */
    public function wantsNotification(string $channel): bool
    {
        $preferences = $this->notification_preferences ?? [];

        return (bool) ($preferences[$channel] ?? true);
    }

    /**
     * Whether this user is an approved member (owner or team) of any provider.
     */
    public function hasApprovedProviderMembership(): bool
    {
        return $this->providerMemberships()->where('status', 'active')->exists()
            || $this->ownedProviderAccounts()
                ->where('status', ProviderAccount::STATUS_APPROVED)
                ->exists();
    }

    /**
     * Whether this user owns the given provider account.
     */
    public function ownsProviderAccount(ProviderAccount $account): bool
    {
        return $this->ownedProviderAccounts()
            ->whereKey($account->id)
            ->exists();
    }

    /**
     * Whether this user is an active member (owner or team) of the account.
     */
    public function belongsToProviderAccount(ProviderAccount $account): bool
    {
        if ($this->ownsProviderAccount($account)) {
            return true;
        }

        return $this->providerMemberships()
            ->where('provider_account_id', $account->id)
            ->where('status', 'active')
            ->exists();
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'notification_preferences' => 'array',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }
}
