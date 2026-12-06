<?php

use App\Models\Appointment;
use App\Notifications\AppointmentBooked;
use Illuminate\Support\Facades\Notification;

test('appointments starting in about 24 hours get one reminder', function () {
    Notification::fake();

    $appointment = Appointment::factory()->create([
        'status' => Appointment::STATUS_CONFIRMED,
        'starts_at' => now()->addHours(24),
        'ends_at' => now()->addHours(25),
        'reminder_sent_at' => null,
    ]);

    $this->artisan('appointments:send-reminders')->assertSuccessful();

    Notification::assertSentTo($appointment->customer, AppointmentBooked::class);
    expect($appointment->fresh()->reminder_sent_at)->not->toBeNull();

    // Idempotent: a second run sends nothing more.
    $this->artisan('appointments:send-reminders')->assertSuccessful();

    Notification::assertSentTimes(AppointmentBooked::class, 1);
});

test('appointments outside the window or already resolved are not reminded', function () {
    Notification::fake();

    Appointment::factory()->create([
        'status' => Appointment::STATUS_CONFIRMED,
        'starts_at' => now()->addHours(2),
        'ends_at' => now()->addHours(3),
    ]);
    Appointment::factory()->create([
        'status' => Appointment::STATUS_CANCELLED,
        'starts_at' => now()->addHours(24),
        'ends_at' => now()->addHours(25),
    ]);
    Appointment::factory()->create([
        'status' => Appointment::STATUS_COMPLETED,
        'starts_at' => now()->addHours(24),
        'ends_at' => now()->addHours(25),
    ]);

    $this->artisan('appointments:send-reminders')->assertSuccessful();

    Notification::assertNothingSent();
});

test('requested appointments are reminded too', function () {
    Notification::fake();

    $appointment = Appointment::factory()->create([
        'status' => Appointment::STATUS_REQUESTED,
        'starts_at' => now()->addHours(24),
        'ends_at' => now()->addHours(25),
    ]);

    $this->artisan('appointments:send-reminders')->assertSuccessful();

    Notification::assertSentTo($appointment->customer, AppointmentBooked::class);
});
