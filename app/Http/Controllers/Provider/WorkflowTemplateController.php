<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\CaseMilestone;
use App\Models\ProviderAccount;
use App\Models\ServiceCategory;
use App\Models\ServiceOrder;
use App\Models\WorkflowTemplate;
use App\Support\PaginationPresenter;
use App\Support\ProviderAccountResolver;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class WorkflowTemplateController extends Controller
{
    use AuthorizesRequests;

    private const RESPONSIBLE_PARTIES = [
        'provider',
        'customer',
        'school',
        'employer',
        'external_authority',
        'external_institution',
    ];

    /**
     * Workflow templates for the provider accounts the user belongs to.
     */
    public function index(Request $request): Response
    {
        $accountIds = ProviderAccountResolver::approvedAccountIdsFor($request->user());

        $templatePage = WorkflowTemplate::query()
            ->with(['category', 'milestones'])
            ->whereIn('provider_account_id', $accountIds)
            ->orderBy('name')
            ->paginate(20);

        return Inertia::render('provider/workflow-templates', [
            'templates' => $templatePage->getCollection()
                ->map(fn (WorkflowTemplate $template) => [
                    'id' => (string) $template->id,
                    'name' => $template->name,
                    'serviceCategoryId' => $template->service_category_id !== null
                        ? (string) $template->service_category_id
                        : '',
                    'category' => $template->category?->name ?? 'All categories',
                    'status' => $template->status,
                    'steps' => $template->milestones
                        ->map(fn ($milestone) => [
                            'id' => (string) $milestone->id,
                            'name' => $milestone->name,
                            'description' => $milestone->description ?? '',
                            'responsibleParty' => $milestone->responsible_party,
                        ])
                        ->all(),
                ])
                ->all(),
            'pagination' => PaginationPresenter::meta($templatePage),
            'categories' => ServiceCategory::query()
                ->where('status', 'active')
                ->orderBy('name')
                ->get()
                ->map(fn (ServiceCategory $category) => [
                    'id' => (string) $category->id,
                    'name' => $category->name,
                ])
                ->all(),
            'providerAccounts' => ProviderAccount::query()
                ->with('profile')
                ->whereIn('id', $accountIds)
                ->get()
                ->map(fn (ProviderAccount $account) => [
                    'id' => (string) $account->id,
                    'name' => $account->profile->name,
                ])
                ->all(),
            'responsibleParties' => self::RESPONSIBLE_PARTIES,
        ]);
    }

    /**
     * Create a template with its ordered milestones.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'providerAccountId' => ['required', Rule::in(ProviderAccountResolver::approvedAccountIdsFor($request->user()))],
            'name' => ['required', 'string', 'max:255'],
            'serviceCategoryId' => ['nullable', 'integer', Rule::exists('service_categories', 'id')],
            'milestones' => ['required', 'array', 'min:1', 'max:40'],
            'milestones.*.name' => ['required', 'string', 'max:255'],
            'milestones.*.description' => ['nullable', 'string', 'max:1000'],
            'milestones.*.responsibleParty' => ['required', Rule::in(self::RESPONSIBLE_PARTIES)],
        ]);

        $account = ProviderAccount::query()->findOrFail((int) $validated['providerAccountId']);

        $this->authorize('create', [WorkflowTemplate::class, $account]);

        DB::transaction(function () use ($validated, $account): void {
            $template = WorkflowTemplate::query()->create([
                'provider_account_id' => $account->id,
                'service_category_id' => $validated['serviceCategoryId'] ?? null,
                'name' => $validated['name'],
                'status' => 'active',
            ]);

            foreach ($validated['milestones'] as $index => $milestone) {
                $template->milestones()->create([
                    'name' => $milestone['name'],
                    'description' => $milestone['description'] ?? null,
                    'sequence' => $index + 1,
                    'responsible_party' => $milestone['responsibleParty'],
                    'is_required' => true,
                ]);
            }
        });

        return back();
    }

    /**
     * Activate/archive a template, or edit its name, category and
     * milestones. Replacing milestones never alters cases the template
     * was already applied to (they hold their own copies).
     */
    public function update(Request $request, WorkflowTemplate $template): RedirectResponse
    {
        $this->authorize('update', $template);

        $validated = $request->validate([
            'status' => ['sometimes', Rule::in(['active', 'archived'])],
            'name' => ['sometimes', 'string', 'max:255'],
            'serviceCategoryId' => ['sometimes', 'nullable', 'integer', Rule::exists('service_categories', 'id')],
            'milestones' => ['sometimes', 'array', 'min:1', 'max:40'],
            'milestones.*.name' => ['required_with:milestones', 'string', 'max:255'],
            'milestones.*.description' => ['nullable', 'string', 'max:1000'],
            'milestones.*.responsibleParty' => ['required_with:milestones', Rule::in(self::RESPONSIBLE_PARTIES)],
        ]);

        DB::transaction(function () use ($template, $validated): void {
            $template->update([
                'status' => $validated['status'] ?? $template->status,
                'name' => $validated['name'] ?? $template->name,
                'service_category_id' => array_key_exists('serviceCategoryId', $validated)
                    ? $validated['serviceCategoryId']
                    : $template->service_category_id,
            ]);

            if (isset($validated['milestones'])) {
                $template->milestones()->delete();

                foreach ($validated['milestones'] as $index => $milestone) {
                    $template->milestones()->create([
                        'name' => $milestone['name'],
                        'description' => $milestone['description'] ?? null,
                        'sequence' => $index + 1,
                        'responsible_party' => $milestone['responsibleParty'],
                        'is_required' => true,
                    ]);
                }
            }
        });

        return back();
    }

    /**
     * Append a template's milestones to an existing case without touching
     * the template or any other case.
     */
    public function apply(Request $request, ServiceOrder $order): RedirectResponse
    {
        $this->authorize('update', $order);

        $validated = $request->validate([
            'templateId' => ['required', 'integer', Rule::exists('workflow_templates', 'id')],
        ]);

        $template = WorkflowTemplate::query()
            ->with('milestones')
            ->findOrFail((int) $validated['templateId']);

        $this->authorize('view', $template);

        abort_unless($template->provider_account_id === $order->provider_account_id, 403);

        $nextSequence = (int) $order->milestones()->max('sequence') + 1;

        DB::transaction(function () use ($order, $template, $nextSequence): void {
            foreach ($template->milestones as $templateMilestone) {
                $order->milestones()->create([
                    'workflow_template_milestone_id' => $templateMilestone->id,
                    'name' => $templateMilestone->name,
                    'description' => $templateMilestone->description,
                    'sequence' => $nextSequence++,
                    'state' => CaseMilestone::STATE_NOT_STARTED,
                    'responsible_party' => $templateMilestone->responsible_party,
                    'visibility' => CaseMilestone::VISIBILITY_CUSTOMER,
                ]);
            }
        });

        return back();
    }
}
