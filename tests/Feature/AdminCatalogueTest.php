<?php

use App\Models\AuditEvent;
use App\Models\ServiceCategory;
use App\Models\User;
use App\Models\WorkflowTemplate;
use Inertia\Testing\AssertableInertia as Assert;

test('categories and workflow templates render on distinct admin pages', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $this->actingAs($admin)
        ->get('/admin/categories')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/categories'));

    $this->actingAs($admin)
        ->get('/admin/workflow-templates')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/workflow-templates'));
});

test('admins can create and deactivate service categories', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $this->actingAs($admin)
        ->post('/admin/categories', [
            'name' => 'Global Talent',
            'description' => 'Global Talent visa support.',
            'status' => 'active',
        ])
        ->assertRedirect();

    $category = ServiceCategory::query()->where('name', 'Global Talent')->firstOrFail();

    expect($category->slug)->toBe('global-talent')
        ->and($category->status)->toBe('active');

    $this->actingAs($admin)
        ->patch("/admin/categories/{$category->id}", ['status' => 'inactive'])
        ->assertRedirect();

    expect($category->fresh()->status)->toBe('inactive')
        ->and(AuditEvent::query()->where('action', 'Updated service category')->exists())->toBeTrue();
});

test('admins can create a workflow template with milestones', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
    $category = ServiceCategory::factory()->create();

    $this->actingAs($admin)
        ->post('/admin/workflow-templates', [
            'name' => 'Platform student visa flow',
            'serviceCategoryId' => (string) $category->id,
            'milestones' => [
                ['name' => 'Documents received', 'responsibleParty' => 'customer'],
                ['name' => 'Application filed', 'responsibleParty' => 'external_authority'],
            ],
        ])
        ->assertRedirect();

    $template = WorkflowTemplate::query()
        ->where('name', 'Platform student visa flow')
        ->firstOrFail();

    expect($template->provider_account_id)->toBeNull()
        ->and($template->milestones)->toHaveCount(2)
        ->and($template->milestones->first()->sequence)->toBe(1);
});

test('non-admins cannot manage categories or templates', function () {
    $category = ServiceCategory::factory()->create();

    $this->actingAs(User::factory()->create())
        ->post('/admin/categories', ['name' => 'Nope', 'status' => 'active'])
        ->assertForbidden();

    $this->actingAs(User::factory()->create())
        ->patch("/admin/categories/{$category->id}", ['status' => 'inactive'])
        ->assertForbidden();
});
