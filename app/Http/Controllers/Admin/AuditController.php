<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditEvent;
use App\Support\MarketplacePresenter;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditController extends Controller
{
    public function index(Request $request): Response
    {
        $query = $request->query('q', '');

        $events = AuditEvent::query()
            ->with('actor')
            ->when($query !== '', fn ($builder) => $builder->where(function ($inner) use ($query) {
                $inner->where('action', 'like', "%{$query}%")
                    ->orWhereHas('actor', fn ($actor) => $actor->where('name', 'like', "%{$query}%"));
            }))
            ->latest()
            ->take(100)
            ->get();

        return Inertia::render('admin/audit', [
            'events' => $events
                ->map(fn (AuditEvent $event) => MarketplacePresenter::auditEvent($event))
                ->all(),
            'query' => $query,
        ]);
    }
}
