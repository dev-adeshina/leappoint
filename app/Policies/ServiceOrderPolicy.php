<?php

namespace App\Policies;

use App\Models\ServiceOrder;
use App\Models\User;
use App\Policies\Concerns\InteractsWithProviderAccess;

class ServiceOrderPolicy
{
    use InteractsWithProviderAccess;

    public function view(User $user, ServiceOrder $order): bool
    {
        return $user->id === $order->customer_user_id
            || $this->belongsToProvider($user, $order->providerAccount);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, ServiceOrder $order): bool
    {
        return $this->belongsToProvider($user, $order->providerAccount);
    }
}
