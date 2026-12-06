<?php

namespace App\Notifications\Concerns;

use App\Models\User;

trait RespectsNotificationPreferences
{
    /**
     * Filter channels by the user's saved notification preferences.
     * Non-user notifiables (e.g. on-demand addresses) keep all channels.
     *
     * @param  array<int, string>  $channels
     * @return array<int, string>
     */
    protected function preferredChannels(object $notifiable, array $channels = ['database', 'mail']): array
    {
        if (! $notifiable instanceof User) {
            return $channels;
        }

        return array_values(array_filter(
            $channels,
            fn (string $channel) => $notifiable->wantsNotification($channel === 'mail' ? 'email' : 'in_app'),
        ));
    }
}
