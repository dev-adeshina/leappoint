<?php

namespace App\Http\Responses;

use App\Support\WorkspaceUrl;
use Illuminate\Http\Request;
use Laravel\Fortify\Contracts\LoginResponse;
use Laravel\Fortify\Contracts\RegisterResponse;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse;
use Symfony\Component\HttpFoundation\Response;

/**
 * Shared Fortify response for login, registration and two-factor login:
 * send each user to their own workspace (honouring any intended URL,
 * e.g. a separate provider/admin login page visit, via guest()).
 */
class WorkspaceRedirectResponse implements LoginResponse, RegisterResponse, TwoFactorLoginResponse
{
    public function toResponse($request): Response
    {
        /** @var Request $request */
        $user = $request->user();

        $fallback = $user !== null ? WorkspaceUrl::for($user) : '/customer';

        // Accounts registered through the provider sign-up before the
        // account intent was recorded have no provider signal on the
        // user yet — treat a login/registration submitted from the
        // provider pages as provider intent, same as a fresh sign-up.
        if ($fallback === '/customer' && $user !== null) {
            $refererPath = parse_url((string) $request->headers->get('referer'), PHP_URL_PATH);

            if (is_string($refererPath) && (str_starts_with($refererPath, '/provider/login') || str_starts_with($refererPath, '/provider/register'))) {
                $fallback = WorkspaceUrl::applicationUrlFor($user);
            }
        }

        return redirect()->guest($fallback);
    }
}
