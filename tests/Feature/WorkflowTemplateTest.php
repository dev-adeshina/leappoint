<?php

use App\Models\ProviderAccount;
use App\Models\ServiceCategory;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Models\WorkflowTemplate;

test('providers can create a workflow template with milestones', function () {
    $account = ProviderAccount::factory()->create();
    $owner = $account->owner;
    $category = ServiceCategory::factory()->create();

    $this->actingAs($owner)
        ->post('/provider/workflow-templates', [
            'providerAccountId' => (string) $account->id,
            'name' => 'Student visa standard',
            'serviceCategoryId' => (string) $category->id,
            'milestones' => [
                ['name' => 'Documents collected', 'description' => 'Passport and CAS.', 'responsibleParty' => 'provider'],
                ['name' => 'Application submitted', 'responsibleParty' => 'external_authority'],
            ],
        ])
        ->assertRedirect();

    $template = WorkflowTemplate::query()->where('name', 'Student visa standard')->firstOrFail();

    expect($template->provider_account_id)->toBe($account->id)
        ->and($template->service_category_id)->toBe($category->id)
        ->and($template->milestones)->toHaveCount(2)
        ->and($template->milestones->first()->sequence)->toBe(1)
        ->and($template->milestones->last()->responsible_party)->toBe('external_authority');
});

test('providers can apply a template to an existing case', function () {
    $account = ProviderAccount::factory()->create();
    $order = ServiceOrder::factory()->create(['provider_account_id' => $account->id]);

    $template = WorkflowTemplate::factory()->create(['provider_account_id' => $account->id]);
    $template->milestones()->create(['name' => 'Step A', 'sequence' => 1, 'responsible_party' => 'provider']);
    $template->milestones()->create(['name' => 'Step B', 'sequence' => 2, 'responsible_party' => 'customer']);

    $this->actingAs($account->owner)
        ->post("/provider/orders/{$order->id}/apply-template", [
            'templateId' => (string) $template->id,
        ])
        ->assertRedirect();

    $milestones = $order->milestones()->orderBy('sequence')->get();

    expect($milestones)->toHaveCount(2)
        ->and($milestones->first()->name)->toBe('Step A')
        ->and($milestones->last()->state)->toBe('not_started');
});

test('providers can edit a template’s name and milestones', function () {
    $account = ProviderAccount::factory()->create();
    $template = WorkflowTemplate::factory()->create([
        'provider_account_id' => $account->id,
        'name' => 'Old name',
        'status' => 'active',
    ]);
    $template->milestones()->create(['name' => 'Old step', 'sequence' => 1, 'responsible_party' => 'provider']);

    $category = ServiceCategory::factory()->create();

    $this->actingAs($account->owner)
        ->patch("/provider/workflow-templates/{$template->id}", [
            'name' => 'New name',
            'serviceCategoryId' => (string) $category->id,
            'milestones' => [
                ['name' => 'First new step', 'description' => '', 'responsibleParty' => 'customer'],
                ['name' => 'Second new step', 'description' => 'Details.', 'responsibleParty' => 'provider'],
            ],
        ])
        ->assertRedirect();

    $fresh = $template->fresh();

    expect($fresh->name)->toBe('New name')
        ->and($fresh->service_category_id)->toBe($category->id)
        ->and($fresh->milestones)->toHaveCount(2)
        ->and($fresh->milestones->first()->name)->toBe('First new step')
        ->and($fresh->milestones->last()->sequence)->toBe(2);

    // The status toggle still works on its own.
    $this->actingAs($account->owner)
        ->patch("/provider/workflow-templates/{$template->id}", ['status' => 'archived'])
        ->assertRedirect();

    expect($fresh->fresh()->status)->toBe('archived')
        ->and($fresh->fresh()->milestones)->toHaveCount(2);
});

test('providers cannot edit another provider’s template', function () {
    $account = ProviderAccount::factory()->create();
    $template = WorkflowTemplate::factory()->create(['name' => 'Not yours']);

    $this->actingAs($account->owner)
        ->patch("/provider/workflow-templates/{$template->id}", ['name' => 'Taken over'])
        ->assertForbidden();

    expect($template->fresh()->name)->toBe('Not yours');
});

test('admins can edit a template’s name and milestones', function () {
    $template = WorkflowTemplate::factory()->create([
        'provider_account_id' => null,
        'name' => 'Platform template',
    ]);
    $template->milestones()->create(['name' => 'Before', 'sequence' => 1, 'responsible_party' => 'provider']);

    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $this->actingAs($admin)
        ->patch("/admin/workflow-templates/{$template->id}", [
            'name' => 'Renamed by admin',
            'milestones' => [
                ['name' => 'After', 'description' => '', 'responsibleParty' => 'external_authority'],
            ],
        ])
        ->assertRedirect();

    $fresh = $template->fresh();

    expect($fresh->name)->toBe('Renamed by admin')
        ->and($fresh->milestones)->toHaveCount(1)
        ->and($fresh->milestones->first()->name)->toBe('After');
});

test('providers cannot apply another provider’s template', function () {
    $account = ProviderAccount::factory()->create();
    $order = ServiceOrder::factory()->create(['provider_account_id' => $account->id]);
    $foreignTemplate = WorkflowTemplate::factory()->create();

    $this->actingAs($account->owner)
        ->post("/provider/orders/{$order->id}/apply-template", [
            'templateId' => (string) $foreignTemplate->id,
        ])
        ->assertForbidden();

    expect($order->milestones)->toHaveCount(0);
});
