<?php

use App\Models\User;
use App\Notifications\AppointmentBooked;

test('notification preferences page is displayed', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('notifications.edit'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('settings/notifications')
            ->where('preferences.email', true)
            ->where('preferences.in_app', true));
});

test('notification preferences can be updated', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->patch(route('notifications.update'), ['email' => '1', 'in_app' => '0'])
        ->assertSessionHasNoErrors();

    expect($user->fresh()->wantsNotification('email'))->toBeTrue()
        ->and($user->fresh()->wantsNotification('in_app'))->toBeFalse();
});

test('notifications skip channels the user disabled', function () {
    $user = User::factory()->create([
        'notification_preferences' => ['email' => false, 'in_app' => true],
    ]);

    $notification = new AppointmentBooked('New booking', 'A consultation was booked.', '/provider/appointments');

    expect($notification->via($user))->toBe(['database'])
        ->and($notification->via(User::factory()->create()))->toBe(['database', 'mail']);
});
