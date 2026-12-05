<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class UpdateUserLastSeen
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user) {
            $now = now('Europe/Kyiv');
            $lastSeen = $user->last_seen_at;

            if ($lastSeen === null || abs($lastSeen->diffInSeconds($now)) >= 15) {
                $user->forceFill(['last_seen_at' => $now])->saveQuietly();
            }
        }

        return $next($request);
    }
}
