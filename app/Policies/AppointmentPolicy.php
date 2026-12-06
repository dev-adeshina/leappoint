<?php

namespace App\Policies;

use App\Models\Appointment;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class AppointmentPolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, Appointment $appointment): bool
    {
        return $user->id === $appointment->customer_user_id
            || $this->belongsToProvider($user, $appointment->providerAccount);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Appointment $appointment): bool
    {
        return $this->belongsToProvider($user, $appointment->providerAccount);
    }

    public function cancel(User $user, Appointment $appointment): bool
    {
        return $user->id === $appointment->customer_user_id
            || $this->belongsToProvider($user, $appointment->providerAccount);
    }

    public function reschedule(User $user, Appointment $appointment): bool
    {
        return $user->id === $appointment->customer_user_id
            || $this->belongsToProvider($user, $appointment->providerAccount);
    }
}
