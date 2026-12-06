<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Review;
use App\Models\ServiceOrder;
use App\Support\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ReviewController extends Controller
{
    /**
     * Leave a review for the customer's own completed order or appointment.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'reviewableType' => ['required', Rule::in(['order', 'appointment'])],
            'reviewableId' => ['required', 'integer'],
            'rating' => ['required', 'integer', 'between:1,5'],
            'content' => ['nullable', 'string', 'max:2000'],
        ]);

        $user = $request->user();

        [$reviewable, $providerAccountId] = $validated['reviewableType'] === 'order'
            ? $this->resolveOrder($user->id, (int) $validated['reviewableId'])
            : $this->resolveAppointment($user->id, (int) $validated['reviewableId']);

        $alreadyReviewed = Review::query()
            ->where('user_id', $user->id)
            ->where('reviewable_type', $reviewable->getMorphClass())
            ->where('reviewable_id', $reviewable->getKey())
            ->exists();

        if ($alreadyReviewed) {
            throw ValidationException::withMessages([
                'review' => 'You have already reviewed this transaction.',
            ]);
        }

        $review = Review::query()->create([
            'user_id' => $user->id,
            'provider_account_id' => $providerAccountId,
            'reviewable_type' => $reviewable->getMorphClass(),
            'reviewable_id' => $reviewable->getKey(),
            'rating' => $validated['rating'],
            'content' => $validated['content'] ?? null,
            'status' => Review::STATUS_PENDING,
        ]);

        AuditLogger::log($user, 'Submitted review', $review, [
            'subject_label' => 'Review #'.$review->id,
            'rating' => $review->rating,
        ]);

        return back()->with('success', 'Thanks — your review is awaiting moderation.');
    }

    /**
     * @return array{0: ServiceOrder, 1: int}
     */
    private function resolveOrder(int $userId, int $orderId): array
    {
        $order = ServiceOrder::query()->findOrFail($orderId);

        abort_unless($order->customer_user_id === $userId, 403);

        $this->ensureCompleted($order->status, ServiceOrder::STATUS_COMPLETED);

        return [$order, $order->provider_account_id];
    }

    /**
     * @return array{0: Appointment, 1: int}
     */
    private function resolveAppointment(int $userId, int $appointmentId): array
    {
        $appointment = Appointment::query()->findOrFail($appointmentId);

        abort_unless($appointment->customer_user_id === $userId, 403);

        $this->ensureCompleted($appointment->status, Appointment::STATUS_COMPLETED);

        return [$appointment, $appointment->provider_account_id];
    }

    private function ensureCompleted(string $status, string $completed): void
    {
        if ($status !== $completed) {
            throw ValidationException::withMessages([
                'review' => 'You can review this transaction once it is completed.',
            ]);
        }
    }
}
