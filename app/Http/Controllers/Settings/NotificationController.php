<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    /**
     * Show the user's notification channel preferences.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/notifications', [
            'preferences' => [
                'email' => $request->user()->wantsNotification('email'),
                'in_app' => $request->user()->wantsNotification('in_app'),
            ],
        ]);
    }

    /**
     * Update which channels the user is notified on.
     */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['nullable', 'boolean'],
            'in_app' => ['nullable', 'boolean'],
        ]);

        $request->user()->update([
            'notification_preferences' => [
                'email' => (bool) ($validated['email'] ?? false),
                'in_app' => (bool) ($validated['in_app'] ?? false),
            ],
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Notification preferences updated.')]);

        return back();
    }
}
