<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\IpUtils;
use Symfony\Component\HttpFoundation\Response;

class RestrictAdminIpAccess
{
    /**
     * Restrict the admin portal by client IP when an allowlist is configured.
     *
     * Opt-in via ADMIN_ALLOWED_IPS (see config/admin.php): when the list is
     * empty every request passes. Disallowed requests get a stealth 404 so
     * the portal is indistinguishable from a missing page.
     *
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $allowedIps = config('admin.allowed_ips', []);

        if ($allowedIps === []) {
            return $next($request);
        }

        $ip = (string) $request->ip();

        foreach ($allowedIps as $allowedIp) {
            if (IpUtils::checkIp($ip, $allowedIp)) {
                return $next($request);
            }
        }

        abort(404);
    }
}
