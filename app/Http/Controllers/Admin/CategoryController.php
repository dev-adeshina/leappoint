<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ServiceCategory;
use App\Models\WorkflowTemplate;
use App\Support\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    private const RESPONSIBLE_PARTIES = [
        'provider',
        'customer',
        'school',
        'employer',
        'external_authority',
        'external_institution',
    ];

    public function index(): Response
    {
        return Inertia::render('admin/categories', $this->pageProps());
    }

    public function templates(): Response
    {
        return Inertia::render('admin/workflow-templates', $this->pageProps());
    }

    /**
     * @return array<string, mixed>
     */
    private function pageProps(): array
    {
        $categories = ServiceCategory::query()
            ->withCount(['listings' => fn ($query) => $query->where('status', 'published')])
            ->orderBy('name')
            ->get()
            ->map(fn (ServiceCategory $category) => [
                'id' => (string) $category->id,
                'name' => $category->name,
                'description' => $category->description ?? '',
                'count' => $category->listings_count,
                'status' => $category->status,
            ])
            ->all();

        $templates = WorkflowTemplate::query()
            ->with(['category', 'milestones'])
            ->orderBy('name')
            ->get()
            ->map(fn (WorkflowTemplate $template) => [
                'id' => (string) $template->id,
                'name' => $template->name,
                'serviceCategoryId' => $template->service_category_id !== null
                    ? (string) $template->service_category_id
                    : '',
                'category' => $template->service_category_id !== null
                    ? (string) (ServiceCategory::query()->whereKey($template->service_category_id)->value('name') ?? 'All categories')
                    : 'All categories',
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
            ->all();

        return [
            'categories' => $categories,
            'templates' => $templates,
            'responsibleParties' => self::RESPONSIBLE_PARTIES,
        ];
    }

    /**
     * Create a service category.
     */
    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:service_categories,name'],
            'description' => ['nullable', 'string', 'max:1000'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ]);

        $category = ServiceCategory::query()->create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
            'description' => $validated['description'] ?? null,
            'status' => $validated['status'],
        ]);

        AuditLogger::log($request->user(), 'Created service category', $category, [
            'subject_label' => $category->name,
        ]);

        return back();
    }

    /**
     * Update a category (or just toggle its status).
     */
    public function updateCategory(Request $request, ServiceCategory $category): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255', Rule::unique('service_categories', 'name')->ignore($category->id)],
            'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'status' => ['sometimes', Rule::in(['active', 'inactive'])],
        ]);

        $category->fill($validated);

        if (isset($validated['name'])) {
            $category->slug = Str::slug($validated['name']);
        }

        $category->save();

        AuditLogger::log($request->user(), 'Updated service category', $category, [
            'subject_label' => $category->name,
        ]);

        return back();
    }

    /**
     * Create a platform-level workflow template.
     */
    public function storeTemplate(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'serviceCategoryId' => ['nullable', 'integer', Rule::exists('service_categories', 'id')],
            'milestones' => ['required', 'array', 'min:1', 'max:40'],
            'milestones.*.name' => ['required', 'string', 'max:255'],
            'milestones.*.description' => ['nullable', 'string', 'max:1000'],
            'milestones.*.responsibleParty' => ['required', Rule::in(self::RESPONSIBLE_PARTIES)],
        ]);

        $template = DB::transaction(function () use ($validated): WorkflowTemplate {
            $template = WorkflowTemplate::query()->create([
                'provider_account_id' => null,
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

            return $template;
        });

        AuditLogger::log($request->user(), 'Created workflow template', $template, [
            'subject_label' => $template->name,
        ]);

        return back();
    }

    /**
     * Activate/archive a workflow template, or edit its name, category
     * and milestones.
     */
    public function updateTemplate(Request $request, WorkflowTemplate $template): RedirectResponse
    {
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

        AuditLogger::log($request->user(), 'Updated workflow template', $template, [
            'subject_label' => $template->name,
            'status' => $template->status,
        ]);

        return back();
    }
}
