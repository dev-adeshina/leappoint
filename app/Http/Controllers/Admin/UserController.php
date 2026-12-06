<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\AuditLogger;
use App\Support\PaginationPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $query = $request->query('q', '');
        $role = $request->query('role', '');

        $userPage = User::query()
            ->when($query !== '', fn ($builder) => $builder->where(function ($inner) use ($query) {
                $inner->where('name', 'like', "%{$query}%")
                    ->orWhere('email', 'like', "%{$query}%");
            }))
            ->when($role !== '', fn ($builder) => $builder->where('role', $role))
            ->orderBy('name')
            ->paginate(20);

        $users = $userPage->getCollection();

        return Inertia::render('admin/users', [
            'users' => $users->map(fn (User $user) => [
                'id' => (string) $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'roleLabel' => $user->role === User::ROLE_ADMIN ? 'Admin / support' : 'Customer',
                'status' => $user->status,
                'joinedAtLabel' => $user->created_at?->format('M Y') ?? '',
            ])->all(),
            'pagination' => PaginationPresenter::meta($userPage),
            'filters' => ['q' => $query, 'role' => $role],
        ]);
    }

    public function updateStatus(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in([User::STATUS_ACTIVE, User::STATUS_SUSPENDED])],
        ]);

        abort_if($user->isAdmin(), 403, 'Administrator accounts cannot be suspended here.');

        $user->update(['status' => $validated['status']]);

        AuditLogger::log(
            $request->user(),
            $validated['status'] === User::STATUS_SUSPENDED ? 'Suspended user account' : 'Reactivated user account',
            $user,
            ['subject_label' => $user->name],
        );

        return back();
    }
}
