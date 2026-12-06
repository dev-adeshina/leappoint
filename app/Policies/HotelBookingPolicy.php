<?php

namespace App\Policies;

use App\Models\HotelBooking;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class HotelBookingPolicy
{
    use InteractsWithProviderAccess;

    public function create(User $user): bool
    {
        return true;
    }

    public function view(User $user, HotelBooking $booking): bool
    {
        if ($user->id === $booking->customer_user_id
            || $user->id === $booking->booked_by_user_id) {
            return true;
        }

        return $booking->providerAccount !== null
            && $this->belongsToProvider($user, $booking->providerAccount);
    }
}
