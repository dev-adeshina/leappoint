<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ServiceCategory;
use App\Models\WorkflowTemplate;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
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
                'category' => $template->category->name,
                'steps' => $template->milestones->pluck('name')->all(),
            ])
            ->all();

        return Inertia::render('admin/categories', [
            'categories' => $categories,
            'templates' => $templates,
        ]);
    }
}
