<?php

use App\Models\Appointment;
use App\Models\ConsultationType;
use App\Models\Payment;
use App\Models\ProviderAccount;
use App\Models\User;
use Carbon\CarbonImmutable;
use Database\Seeders\DatabaseSeeder;

function nextSlotFor(ConsultationType $consultation, int $dayOfWeek = 2): string
{
    $now = CarbonImmutable::now($consultation->timezone);
    $diff = ($dayOfWeek - (int) $now->format('w') + 7) % 7;
    $diff = $diff === 0 ? 7 : $diff;
    $date = $now->addDays($diff)->startOfDay();

    return 'slot-'.$date->format('Y-m-d').' 09:00';
}

test('customers can book a free auto confirmed consultation slot', function () {
    $this->seed(DatabaseSeeder::class);
    $customer = User::where('email', 'amara@example.com')->firstOrFail();
    $consultation = ConsultationType::query()
        ->where('title', 'Free introductory call')
        ->firstOrFail();

    $slot = nextSlotFor($consultation, 3);

    $this->actingAs($customer)
        ->post("/customer/appointments/book/{$consultation->id}", ['slot' => $slot])
        ->assertRedirect("/customer/appointments/book/{$consultation->id}?booked=".Appointment::query()->latest('id')->value('appointment_number').'&status=confirmed');

    $this->assertDatabaseHas('appointments', [
        'consultation_type_id' => $consultation->id,
        'customer_user_id' => $customer->id,
        'status' => Appointment::STATUS_CONFIRMED,
    ]);
});

test('paid consultations are held awaiting payment not confirmed', function () {
    $this->seed(DatabaseSeeder::class);
    $customer = User::where('email', 'priya@example.com')->firstOrFail();
    $consultation = ConsultationType::query()
        ->where('title', 'Student visa strategy consultation')
        ->firstOrFail();

    $response = $this->actingAs($customer)
        ->post("/customer/appointments/book/{$consultation->id}", ['slot' => nextSlotFor($consultation, 2)]);

    $this->assertDatabaseHas('appointments', [
        'consultation_type_id' => $consultation->id,
        'customer_user_id' => $customer->id,
        'status' => Appointment::STATUS_AWAITING_PAYMENT,
    ]);

    $payment = Payment::query()->latest('id')->firstOrFail();
    $response->assertRedirect(url('/payments/callback?reference='.$payment->gateway_reference));
});

test('double booking the same slot is rejected', function () {
    $this->seed(DatabaseSeeder::class);
    $customer = User::where('email', 'amara@example.com')->firstOrFail();
    $other = User::where('email', 'priya@example.com')->firstOrFail();
    $consultation = ConsultationType::query()
        ->where('title', 'Student visa strategy consultation')
        ->firstOrFail();

    $slot = nextSlotFor($consultation, 4);

    $this->actingAs($customer)
        ->post("/customer/appointments/book/{$consultation->id}", ['slot' => $slot])
        ->assertRedirect();

    $this->actingAs($other)
        ->post("/customer/appointments/book/{$consultation->id}", ['slot' => $slot])
        ->assertSessionHasErrors('slot');

    $startsAt = substr($slot, 5).':00';
    expect(Appointment::query()
        ->where('consultation_type_id', $consultation->id)
        ->where('starts_at', $startsAt)
        ->count())->toBe(1);
});

test('slots outside availability are rejected', function () {
    $this->seed(DatabaseSeeder::class);
    $customer = User::where('email', 'amara@example.com')->firstOrFail();
    $consultation = ConsultationType::query()
        ->where('title', 'Student visa strategy consultation')
        ->firstOrFail();

    // Next Monday 09:00 — Meridian availability is Tue/Wed/Thu only.
    $slot = nextSlotFor($consultation, 1);

    $this->actingAs($customer)
        ->post("/customer/appointments/book/{$consultation->id}", ['slot' => $slot])
        ->assertSessionHasErrors('slot');
});

test('providers can record appointment outcomes but customers cannot', function () {
    $this->seed(DatabaseSeeder::class);
    $appointment = Appointment::query()
        ->where('status', Appointment::STATUS_CONFIRMED)
        ->firstOrFail();
    $owner = $appointment->providerAccount->owner;

    $this->actingAs($owner)
        ->patch("/provider/appointments/{$appointment->id}", ['status' => Appointment::STATUS_COMPLETED])
        ->assertRedirect();

    expect($appointment->fresh()->status)->toBe(Appointment::STATUS_COMPLETED);

    $outsiderAccount = ProviderAccount::factory()->create([
        'status' => ProviderAccount::STATUS_APPROVED,
    ]);
    $outsider = $outsiderAccount->owner;

    $this->actingAs($outsider)
        ->patch("/provider/appointments/{$appointment->id}", ['status' => Appointment::STATUS_NO_SHOW])
        ->assertForbidden();
});

test('providers can create consultation types', function () {
    $this->seed(DatabaseSeeder::class);
    $owner = User::where('email', 'elena@meridian.example')->firstOrFail();
    $account = ProviderAccount::query()
        ->whereHas('profile', fn ($query) => $query->where('name', 'Meridian Study Advisors'))
        ->firstOrFail();

    $this->actingAs($owner)
        ->post('/provider/appointments/consultation-types', [
            'providerAccountId' => (string) $account->id,
            'title' => 'Document review session',
            'description' => 'We review your document pack together.',
            'duration' => '45',
            'format' => 'online',
            'timezone' => 'Europe/London',
            'price' => '60',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('consultation_types', [
        'provider_account_id' => $account->id,
        'title' => 'Document review session',
        'duration_minutes' => 45,
    ]);
});

test('guests cannot book consultations', function () {
    $this->seed(DatabaseSeeder::class);
    $consultation = ConsultationType::query()->firstOrFail();

    $this->post("/customer/appointments/book/{$consultation->id}", [
        'slot' => nextSlotFor($consultation, 2),
    ])->assertRedirect('/customer/login');
});
