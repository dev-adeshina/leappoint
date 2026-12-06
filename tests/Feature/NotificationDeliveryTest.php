<?php

use App\Models\ConsultationType;
use App\Models\User;
use App\Notifications\AppointmentBooked;
use Carbon\CarbonImmutable;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Notification;

test('booking a consultation notifies the provider owner', function () {
    Notification::fake();
    $this->seed(DatabaseSeeder::class);

    $customer = User::where('email', 'amara@example.com')->firstOrFail();
    $consultation = ConsultationType::query()
        ->where('title', 'Free introductory call')
        ->firstOrFail();

    // The free introduction is available on Wednesdays (day 3).
    $now = CarbonImmutable::now($consultation->timezone);
    $diff = (3 - (int) $now->format('w') + 7) % 7;
    $diff = $diff === 0 ? 7 : $diff;
    $slot = 'slot-'.$now->addDays($diff)->format('Y-m-d').' 09:00';

    $this->actingAs($customer)
        ->post("/customer/appointments/book/{$consultation->id}", ['slot' => $slot])
        ->assertRedirect();

    Notification::assertSentTo(
        $consultation->providerAccount->owner,
        AppointmentBooked::class,
    );
});
