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

        return redirect()->guest($fallback);
    }
}
