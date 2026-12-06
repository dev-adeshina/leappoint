<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\ProviderAccount;
use App\Models\ProviderClient;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use App\Support\ProviderAccountResolver;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ClientController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request): Response
    {
        $query = $request->query('q', '');

        $clientPage = ProviderClient::query()
            ->whereIn('provider_account_id', ProviderAccountResolver::approvedAccountIdsFor($request->user()))
            ->when($query !== '', fn ($builder) => $builder->where(function ($inner) use ($query) {
                $inner->where('name', 'like', "%{$query}%")
                    ->orWhere('email', 'like', "%{$query}%")
                    ->orWhere('location', 'like', "%{$query}%");
            }))
            ->orderBy('name')
            ->paginate(20);

        return Inertia::render('provider/clients', [
            'clients' => $clientPage->getCollection()
                ->map(fn (ProviderClient $client) => MarketplacePresenter::client($client))
                ->all(),
            'pagination' => PaginationPresenter::meta($clientPage),
            'query' => $query,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'providerAccountId' => ['required', Rule::in(ProviderAccountResolver::approvedAccountIdsFor($request->user()))],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $accountId = (int) $validated['providerAccountId'];
        $account = ProviderAccount::query()->findOrFail($accountId);

        $this->authorize('create', [ProviderClient::class, $account]);

        ProviderClient::query()->create([
            'provider_account_id' => $account->id,
            'user_id' => User::query()->where('email', $validated['email'])->value('id'),
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'location' => $validated['location'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ]);

        return back();
    }

    public function show(ProviderClient $client): Response
    {
        $this->authorize('view', $client);

        $client->load(['providerAccount.profile']);

        $orders = $client->user_id !== null
            ? ServiceOrder::query()
                ->with(['customer', 'providerAccount.profile', 'serviceListing', 'milestones.history.changer', 'payments'])
                ->where('customer_user_id', $client->user_id)
                ->orderByDesc('created_at')
                ->get()
            : collect();

        return Inertia::render('provider/client-detail', [
            'client' => MarketplacePresenter::client($client),
            'orders' => $orders
                ->map(fn ($order) => MarketplacePresenter::order($order, includeMilestones: true, customerVisibleOnly: true))
                ->all(),
        ]);
    }

    public function update(Request $request, ProviderClient $client): RedirectResponse
    {
        $this->authorize('update', $client);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $client->update($validated);

        return back();
    }
}
