<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\ProviderAccount;
use App\Models\ProviderMember;
use App\Models\User;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use App\Support\ProviderAccountResolver;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request): Response
    {
        $accountIds = ProviderAccountResolver::approvedAccountIdsFor($request->user());

        $memberPage = ProviderMember::query()
            ->with(['user', 'providerAccount.profile'])
            ->whereIn('provider_account_id', $accountIds)
            ->orderBy('role')
            ->orderBy('id')
            ->paginate(20);

        return Inertia::render('provider/team', [
            'members' => $memberPage->getCollection()
                ->map(fn (ProviderMember $member) => MarketplacePresenter::member($member))
                ->all(),
            'pagination' => PaginationPresenter::meta($memberPage),
            'providerAccounts' => ProviderAccount::query()
                ->with('profile')
                ->whereIn('id', $accountIds)
                ->get()
                ->map(fn (ProviderAccount $account) => [
                    'id' => (string) $account->id,
                    'name' => $account->profile->name,
                ])
                ->all(),
        ]);
    }

    /**
     * Invite a team member by email. Existing users join as invited members;
     * unknown emails get a placeholder user the invitee activates on sign-up.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'providerAccountId' => ['required', Rule::in(ProviderAccountResolver::approvedAccountIdsFor($request->user()))],
            'email' => ['required', 'email', 'max:255'],
            'role' => ['required', Rule::in([
                ProviderMember::ROLE_CASE_MANAGER,
                ProviderMember::ROLE_ADVISOR,
            ])],
        ]);

        $account = ProviderAccount::query()->findOrFail((int) $validated['providerAccountId']);
        $this->authorize('create', [ProviderMember::class, $account]);

        $invitedUser = User::query()->firstOrCreate(
            ['email' => $validated['email']],
            [
                'name' => Str::before($validated['email'], '@'),
                'password' => Hash::make(Str::random(32)),
                'role' => User::ROLE_CUSTOMER,
                'status' => 'invited',
            ],
        );

        ProviderMember::query()->updateOrCreate(
            ['provider_account_id' => $account->id, 'user_id' => $invitedUser->id],
            ['role' => $validated['role'], 'status' => 'invited'],
        );

        return back();
    }

    public function updateRole(Request $request, ProviderMember $member): RedirectResponse
    {
        $this->authorize('update', $member);

        $validated = $request->validate([
            'role' => ['required', Rule::in([
                ProviderMember::ROLE_CASE_MANAGER,
                ProviderMember::ROLE_ADVISOR,
            ])],
        ]);

        $member->update(['role' => $validated['role']]);

        return back();
    }
}
