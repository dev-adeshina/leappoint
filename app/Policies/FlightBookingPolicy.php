<?php

namespace App\Policies;

use App\Models\FlightBooking;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class FlightBookingPolicy
{
    use InteractsWithProviderAccess;

    public function create(User $user): bool
    {
        return true;
    }

    public function view(User $user, FlightBooking $booking): bool
    {
        if ($user->id === $booking->customer_user_id
            || $user->id === $booking->booked_by_user_id) {
            return true;
        }

        return $booking->providerAccount !== null
            && $this->belongsToProvider($user, $booking->providerAccount);
    }
}
