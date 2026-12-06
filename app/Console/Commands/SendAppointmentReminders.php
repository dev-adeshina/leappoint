<?php

namespace App\Console\Commands;

use App\Models\Appointment;
use App\Models\ProviderProfile;
use App\Notifications\AppointmentBooked;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Notification;

#[Signature('appointments:send-reminders')]
#[Description('Send 24-hour reminders for upcoming confirmed/requested appointments')]
class SendAppointmentReminders extends Command
{
    /**
     * Notify customers whose appointment starts in roughly 24 hours.
     * Runs hourly (see routes/console.php); reminder_sent_at makes it
     * idempotent across overlapping windows.
     */
    public function handle(): int
    {
        $windowStart = now()->addHours(23);
        $windowEnd = now()->addHours(25);

        $appointments = Appointment::query()
            ->with(['customer', 'consultationType', 'providerAccount.profile'])
            ->whereIn('status', [
                Appointment::STATUS_CONFIRMED,
                Appointment::STATUS_REQUESTED,
            ])
            ->whereNull('reminder_sent_at')
            ->whereBetween('starts_at', [$windowStart, $windowEnd])
            ->get();

        foreach ($appointments as $appointment) {
            $profileName = ProviderProfile::query()
                ->where('provider_account_id', $appointment->provider_account_id)
                ->value('name');
            $providerName = is_string($profileName) && $profileName !== ''
                ? $profileName
                : 'the provider';

            Notification::send($appointment->customer, new AppointmentBooked(
                'Appointment reminder',
                "Your appointment for {$appointment->consultationType->title} with {$providerName} "
                    .'starts tomorrow, '.$appointment->starts_at->format('D j M Y H:i')
                    ." ({$appointment->timezone}).",
                '/customer/appointments',
            ));

            $appointment->update(['reminder_sent_at' => now()]);
        }

        $this->info("Sent {$appointments->count()} appointment reminder(s).");

        return self::SUCCESS;
    }
}
