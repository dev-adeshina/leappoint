<?php

namespace App\Providers;

use App\Actions\Fortify\CreateNewUser;
use App\Actions\Fortify\ResetUserPassword;
use App\Http\Responses\WorkspaceRedirectResponse;
use App\Models\User;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LoginResponse;
use Laravel\Fortify\Contracts\RegisterResponse;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
{
    /**
     * Bcrypt hash checked against when the login email does not belong to
     * an account, so unknown-user attempts cost the same as real ones and
     * valid admin emails cannot be enumerated by response timing.
     */
    private const DUMMY_PASSWORD_HASH = '$2y$12$7Ymq6moM4xkB0MMwSheuxu7q0aTLD7.ahU3gj.IoJGhQlwr7paHmG';

    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Send every signed-in user to their own workspace by role:
        // admin -> /admin, approved provider -> /provider, customer -> /customer.
        $this->app->singleton(LoginResponse::class, WorkspaceRedirectResponse::class);
        $this->app->singleton(RegisterResponse::class, WorkspaceRedirectResponse::class);
        $this->app->singleton(TwoFactorLoginResponse::class, WorkspaceRedirectResponse::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureActions();
        $this->configureViews();
        $this->configureRateLimiting();
        $this->configureAdminAuthLogging();
    }

    /**
     * Configure Fortify actions.
     */
    private function configureActions(): void
    {
        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);
        Fortify::createUsersUsing(CreateNewUser::class);

        // Suspended accounts must not be able to sign in at all; the
        // EnsureUserIsActive middleware covers sessions established
        // before a suspension. Returning null makes Fortify treat the
        // attempt as a normal failed login (no account-status leak).
        Fortify::authenticateUsing(function (Request $request) {
            $user = User::query()
                ->where(Fortify::username(), $request->input(Fortify::username()))
                ->first();

            // Always run a bcrypt check (against a dummy hash when there
            // is no usable account) so response timing does not reveal
            // whether the email exists or the account is suspended.
            $passwordMatches = Hash::check(
                (string) $request->input('password'),
                $user?->password ?? self::DUMMY_PASSWORD_HASH,
            );

            if ($user !== null && $user->isActive() && $passwordMatches) {
                // Only allowlisted emails may hold admin access: an account
                // carrying the admin role but missing from the admin email
                // allowlist (config/admin.php) cannot sign in as an admin —
                // treat it as a normal failed login (no status leak).
                if ($user->hasAdminRole() && ! $user->isAdmin()) {
                    return null;
                }

                return $user;
            }

            return null;
        });
    }

    /**
     * Configure Fortify views.
     */
    private function configureViews(): void
    {
        Fortify::loginView(fn (Request $request) => Inertia::render('auth/login', [
            'canResetPassword' => Features::enabled(Features::resetPasswords()),
            'status' => $request->session()->get('status'),
        ]));

        Fortify::resetPasswordView(fn (Request $request) => Inertia::render('auth/reset-password', [
            'email' => $request->email,
            'token' => $request->route('token'),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]));

        Fortify::requestPasswordResetLinkView(fn (Request $request) => Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::verifyEmailView(fn (Request $request) => Inertia::render('auth/verify-email', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::registerView(fn () => Inertia::render('auth/register', [
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]));

        Fortify::twoFactorChallengeView(fn () => Inertia::render('auth/two-factor-challenge'));

        Fortify::confirmPasswordView(fn () => Inertia::render('auth/confirm-password'));
    }

    /**
     * Log administrator sign-ins and failed admin attempts so they can be
     * shipped to log monitoring/alerting. Only admins are logged; regular
     * customer/provider authentication is not recorded here.
     */
    private function configureAdminAuthLogging(): void
    {
        Event::listen(Login::class, function (Login $event): void {
            if ($event->user instanceof User && $event->user->isAdmin()) {
                Log::info('Admin login succeeded', [
                    'user_id' => $event->user->id,
                    'ip' => request()->ip(),
                    'user_agent' => request()->userAgent(),
                ]);
            }
        });

        Event::listen(Failed::class, function (Failed $event): void {
            $email = $event->credentials[Fortify::username()] ?? null;

            if (! is_string($email) || $email === '') {
                return;
            }

            $user = User::query()->where(Fortify::username(), $email)->first();

            if ($user?->isAdmin() === true) {
                Log::warning('Admin login failed', [
                    'user_id' => $user->id,
                    'email' => $email,
                    'ip' => request()->ip(),
                    'user_agent' => request()->userAgent(),
                ]);
            }
        });
    }

    /**
     * Configure rate limiting.
     */
    private function configureRateLimiting(): void
    {
        RateLimiter::for('two-factor', function (Request $request) {
            return Limit::perMinute(5)->by($request->session()->get('login.id'));
        });

        RateLimiter::for('login', function (Request $request) {
            $throttleKey = Str::transliterate(Str::lower($request->input(Fortify::username())).'|'.$request->ip());

            return Limit::perMinute(5)->by($throttleKey);
        });

    }
}
