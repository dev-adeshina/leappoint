<?php

namespace App\Http\Middleware;

use App\Models\ProviderApplication;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureApprovedProviderAccess
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user !== null && ($user->isAdmin() || $user->hasApprovedProviderMembership())) {
            return $next($request);
        }

        if ($user !== null && $user->providerApplications()
            ->where('status', ProviderApplication::STATUS_PENDING)
            ->exists()) {
            return redirect('/provider-application?status=pending');
        }

        return redirect('/provider-application');
    }
}
