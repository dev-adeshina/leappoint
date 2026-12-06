<?php

use App\Models\Appointment;
use App\Models\ConsultationAvailability;
use App\Models\ConsultationType;
use App\Models\ProviderAccount;
use App\Models\User;
use App\Notifications\AppointmentBooked;
use Illuminate\Support\Facades\Notification;

test('providers can add, toggle and remove availability windows', function () {
    $account = ProviderAccount::factory()->create();
    $owner = $account->owner;
    $consultation = ConsultationType::factory()->create([
        'provider_account_id' => $account->id,
    ]);

    $this->actingAs($owner)
        ->post('/provider/appointments/availability', [
            'consultationTypeId' => (string) $consultation->id,
            'dayOfWeek' => '2',
            'startTime' => '09:00',
            'endTime' => '12:00',
        ])
        ->assertRedirect();

    $rule = ConsultationAvailability::query()
        ->where('consultation_type_id', $consultation->id)
        ->firstOrFail();

    expect($rule->day_of_week)->toBe(2)
        ->and($rule->is_active)->toBeTrue();

    $this->actingAs($owner)
        ->patch("/provider/appointments/availability/{$rule->id}", ['isActive' => false])
        ->assertRedirect();

    expect($rule->fresh()->is_active)->toBeFalse();

    $this->actingAs($owner)
        ->delete("/provider/appointments/availability/{$rule->id}")
        ->assertRedirect();

    expect(ConsultationAvailability::query()->whereKey($rule->id)->exists())->toBeFalse();
});

test('providers can retime a rule and switch it from weekly to a specific date', function () {
    $account = ProviderAccount::factory()->create();
    $owner = $account->owner;
    $consultation = ConsultationType::factory()->create([
        'provider_account_id' => $account->id,
    ]);
    $rule = ConsultationAvailability::factory()->create([
        'consultation_type_id' => $consultation->id,
        'day_of_week' => 2,
        'specific_date' => null,
        'start_time' => '09:00',
        'end_time' => '12:00',
    ]);

    $this->actingAs($owner)
        ->patch("/provider/appointments/availability/{$rule->id}", [
            'dayOfWeek' => '',
            'specificDate' => '2026-12-20',
            'startTime' => '10:00',
            'endTime' => '11:30',
        ])
        ->assertRedirect();

    $fresh = $rule->fresh();

    expect($fresh->day_of_week)->toBeNull()
        ->and($fresh->specific_date->toDateString())->toBe('2026-12-20')
        ->and(substr((string) $fresh->start_time, 0, 5))->toBe('10:00')
        ->and(substr((string) $fresh->end_time, 0, 5))->toBe('11:30');
});

test('editing a rule to overlap another rule is rejected', function () {
    $account = ProviderAccount::factory()->create();
    $owner = $account->owner;
    $consultation = ConsultationType::factory()->create([
        'provider_account_id' => $account->id,
    ]);
    $rule = ConsultationAvailability::factory()->create([
        'consultation_type_id' => $consultation->id,
        'day_of_week' => 2,
        'specific_date' => null,
        'start_time' => '09:00',
        'end_time' => '12:00',
    ]);
    ConsultationAvailability::factory()->create([
        'consultation_type_id' => $consultation->id,
        'day_of_week' => 2,
        'specific_date' => null,
        'start_time' => '13:00',
        'end_time' => '15:00',
    ]);

    $this->actingAs($owner)
        ->patch("/provider/appointments/availability/{$rule->id}", [
            'dayOfWeek' => '2',
            'startTime' => '14:00',
            'endTime' => '16:00',
        ])
        ->assertSessionHasErrors('startTime');

    expect(substr((string) $rule->fresh()->start_time, 0, 5))->toBe('09:00');
});

test('availability needs exactly one of weekday or date', function () {
    $account = ProviderAccount::factory()->create();
    $owner = $account->owner;
    $consultation = ConsultationType::factory()->create([
        'provider_account_id' => $account->id,
    ]);

    $this->actingAs($owner)
        ->post('/provider/appointments/availability', [
            'consultationTypeId' => (string) $consultation->id,
            'startTime' => '09:00',
            'endTime' => '12:00',
        ])
        ->assertSessionHasErrors('dayOfWeek');
});

test('customers can request a reschedule and then cancel their appointment', function () {
    $appointment = Appointment::factory()->create([
        'status' => Appointment::STATUS_CONFIRMED,
    ]);
    $customer = $appointment->customer;

    $this->actingAs($customer)
        ->post("/customer/appointments/{$appointment->id}/reschedule")
        ->assertRedirect();

    expect($appointment->fresh()->status)->toBe(Appointment::STATUS_RESCHEDULING_REQUESTED);

    $this->actingAs($customer)
        ->post("/customer/appointments/{$appointment->id}/cancel")
        ->assertRedirect();

    expect($appointment->fresh()->status)->toBe(Appointment::STATUS_CANCELLED);
});

test('other customers cannot cancel someone else’s appointment', function () {
    $appointment = Appointment::factory()->create([
        'status' => Appointment::STATUS_CONFIRMED,
    ]);

    $this->actingAs(User::factory()->create())
        ->post("/customer/appointments/{$appointment->id}/cancel")
        ->assertForbidden();

    expect($appointment->fresh()->status)->toBe(Appointment::STATUS_CONFIRMED);
});

test('providers can reschedule an appointment inside an availability window', function () {
    $account = ProviderAccount::factory()->create();
    $owner = $account->owner;

    $consultation = ConsultationType::factory()->create([
        'provider_account_id' => $account->id,
        'timezone' => 'UTC',
        'duration_minutes' => 60,
    ]);

    $target = now('UTC')->addDays(3)->setTime(10, 0);

    $consultation->availability()->create([
        'specific_date' => $target->toDateString(),
        'day_of_week' => null,
        'start_time' => '09:00',
        'end_time' => '12:00',
        'timezone' => 'UTC',
        'is_active' => true,
    ]);

    $appointment = Appointment::factory()->create([
        'consultation_type_id' => $consultation->id,
        'provider_account_id' => $account->id,
        'status' => Appointment::STATUS_CONFIRMED,
    ]);

    $this->actingAs($owner)
        ->patch("/provider/appointments/{$appointment->id}/reschedule", [
            'startsAt' => $target->format('Y-m-d\TH:i'),
        ])
        ->assertRedirect();

    expect($appointment->fresh()->starts_at->format('Y-m-d H:i'))
        ->toBe($target->format('Y-m-d H:i'));
});

test('cancelling and requesting a reschedule notify the provider owner', function () {
    Notification::fake();

    $appointment = Appointment::factory()->create([
        'status' => Appointment::STATUS_CONFIRMED,
    ]);

    $this->actingAs($appointment->customer)
        ->post("/customer/appointments/{$appointment->id}/reschedule")
        ->assertRedirect();

    Notification::assertSentTo(
        $appointment->providerAccount->owner,
        AppointmentBooked::class,
    );

    $this->actingAs($appointment->customer)
        ->post("/customer/appointments/{$appointment->id}/cancel")
        ->assertRedirect();

    Notification::assertSentTo(
        $appointment->providerAccount->owner,
        AppointmentBooked::class,
    );
});

test('provider reschedule resolves a reschedule request and notifies the customer', function () {
    Notification::fake();

    $account = ProviderAccount::factory()->create();
    $consultation = ConsultationType::factory()->create([
        'provider_account_id' => $account->id,
        'timezone' => 'UTC',
        'duration_minutes' => 60,
    ]);

    $target = now('UTC')->addDays(3)->setTime(10, 0);

    $consultation->availability()->create([
        'specific_date' => $target->toDateString(),
        'day_of_week' => null,
        'start_time' => '09:00',
        'end_time' => '12:00',
        'timezone' => 'UTC',
        'is_active' => true,
    ]);

    $appointment = Appointment::factory()->create([
        'consultation_type_id' => $consultation->id,
        'provider_account_id' => $account->id,
        'status' => Appointment::STATUS_RESCHEDULING_REQUESTED,
    ]);

    $this->actingAs($account->owner)
        ->patch("/provider/appointments/{$appointment->id}/reschedule", [
            'startsAt' => $target->format('Y-m-d\TH:i'),
        ])
        ->assertRedirect();

    $fresh = $appointment->fresh();

    expect($fresh->status)->toBe(Appointment::STATUS_CONFIRMED)
        ->and($fresh->starts_at->format('Y-m-d H:i'))->toBe($target->format('Y-m-d H:i'));

    Notification::assertSentTo($fresh->customer, AppointmentBooked::class);
});

test('providers cannot store a non-http meeting link', function () {
    $appointment = Appointment::factory()->create([
        'status' => Appointment::STATUS_CONFIRMED,
    ]);

    $this->actingAs($appointment->providerAccount->owner)
        ->patch("/provider/appointments/{$appointment->id}", [
            'meetingDetails' => 'javascript:alert(1)',
        ])
        ->assertSessionHasErrors('meetingDetails');

    expect($appointment->fresh()->meeting_details)->toBeNull();
});

test('providers can store a meeting link for an online appointment', function () {
    $appointment = Appointment::factory()->create([
        'status' => Appointment::STATUS_CONFIRMED,
    ]);

    $this->actingAs($appointment->providerAccount->owner)
        ->patch("/provider/appointments/{$appointment->id}", [
            'meetingDetails' => 'https://meet.example.com/abc',
        ])
        ->assertRedirect();

    expect($appointment->fresh()->meeting_details)
        ->toBe('https://meet.example.com/abc');
});
