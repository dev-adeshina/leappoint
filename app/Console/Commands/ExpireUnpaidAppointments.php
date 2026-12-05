<?php

namespace App\Console\Commands;

use App\Models\Appointment;
use App\Models\Payment;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('appointments:expire-unpaid {--minutes= : Hold window in minutes (defaults to the configured hold)}')]
#[Description('Cancel appointments left awaiting payment past the hold window')]
class ExpireUnpaidAppointments extends Command
{
    /**
     * Release consultation slots held by unpaid bookings. Appointments
     * with an already-paid payment are never cancelled.
     */
    public function handle(): int
    {
        $minutes = (int) ($this->option('minutes') ?? config('payments.hold_minutes', 30));

        $expired = Appointment::query()
            ->where('status', Appointment::STATUS_AWAITING_PAYMENT)
            ->where('created_at', '<', now()->subMinutes($minutes))
            ->whereDoesntHave('payments', fn ($query) => $query->where('status', Payment::STATUS_PAID))
            ->get();

        foreach ($expired as $appointment) {
            $appointment->update(['status' => Appointment::STATUS_CANCELLED]);

            $appointment->statusHistory()->create([
                'status' => Appointment::STATUS_CANCELLED,
                'changed_by' => null,
                'note' => 'Cancelled: payment was not received within the hold window.',
            ]);
        }

        $this->info("Cancelled {$expired->count()} unpaid appointment(s).");

        return self::SUCCESS;
    }
}
