<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    /**
     * The signed-in provider's notifications (database channel).
     */
    public function index(Request $request): Response
    {
        $notifications = $request->user()->notifications
            ->map(fn ($notification) => [
                'id' => (string) $notification->id,
                'title' => $notification->data['title'] ?? 'Notification',
                'description' => $notification->data['description'] ?? '',
                'url' => $notification->data['url'] ?? '/provider',
                'createdAtLabel' => $notification->created_at?->format('j M Y, H:i') ?? '',
                'isRead' => $notification->read_at !== null,
            ])
            ->values()
            ->all();

        return Inertia::render('provider/notifications', [
            'notifications' => $notifications,
        ]);
    }

    /**
     * Mark all of the signed-in provider's notifications as read.
     */
    public function markAllRead(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications->markAsRead();

        return back();
    }
}
