<?php

use App\Models\ConsultationAvailability;
use App\Models\ConsultationType;
use App\Models\Inquiry;
use App\Models\ProviderAccount;
use App\Models\ServiceListing;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('home and services pages render database listings', function () {
    $this->seed(DatabaseSeeder::class);

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->has('featuredServices', 3)
            ->has('categories', 5)
            ->has('providers', 3),
        );

    $this->get('/services')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/services')
            ->has('services', 6)
            ->where('filters.q', ''),
        );

    $this->get('/services?q=UK')
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/services')
            ->where('filters.q', 'UK')
            ->has('services', 2),
        );
});

test('service detail shows the listing with provider consultations', function () {
    $this->seed(DatabaseSeeder::class);
    $listing = ServiceListing::query()->where('name', 'like', 'UK student visa%')->firstOrFail();

    $this->get("/services/{$listing->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/service-detail')
            ->where('listing.name', $listing->name)
            ->where('listing.providerName', 'Meridian Study Advisors')
            ->has('consultations', 2),
        );
});

test('draft listings are not publicly visible', function () {
    $draft = ServiceListing::factory()->create(['status' => ServiceListing::STATUS_DRAFT]);

    $this->get("/services/{$draft->id}")->assertNotFound();
    $this->get("/services/{$draft->id}/inquire")->assertNotFound();
});

test('providers index and profile render approved public providers', function () {
    $this->seed(DatabaseSeeder::class);

    $this->get('/providers')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/providers')
            ->has('providers', 3),
        );

    $meridian = ProviderAccount::query()
        ->whereHas('profile', fn ($query) => $query->where('name', 'Meridian Study Advisors'))
        ->firstOrFail();

    $this->get("/providers/{$meridian->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/provider-profile')
            ->where('provider.name', 'Meridian Study Advisors')
            ->has('services', 2)
            ->has('consultations', 2),
        );
});

test('signed in customers can submit an inquiry against a listing', function () {
    $this->seed(DatabaseSeeder::class);
    $customer = User::where('email', 'amara@example.com')->firstOrFail();
    $listing = ServiceListing::query()
        ->where('name', 'like', 'UK student visa%')
        ->firstOrFail();

    $this->actingAs($customer)
        ->post("/services/{$listing->id}/inquire", [
            'subject' => 'September intake question',
            'message' => 'Could you confirm which documents I need for the September intake?',
            'contactPreference' => 'in_app',
        ])
        ->assertRedirect("/services/{$listing->id}/inquire?sent=".Inquiry::query()->latest('id')->value('reference').'&subject=September+intake+question');

    $this->assertDatabaseHas('inquiries', [
        'customer_user_id' => $customer->id,
        'provider_account_id' => $listing->provider_account_id,
        'service_listing_id' => $listing->id,
        'subject' => 'September intake question',
        'status' => Inquiry::STATUS_NEW,
    ]);
});

test('guests are redirected to login when submitting an inquiry', function () {
    $this->seed(DatabaseSeeder::class);
    $listing = ServiceListing::query()->where('name', 'like', 'UK student visa%')->firstOrFail();

    $this->post("/services/{$listing->id}/inquire", [
        'subject' => 'Guest inquiry',
        'message' => 'A sufficiently detailed message for validation purposes.',
    ])->assertRedirect('/customer/login');
});

test('consultation booking page generates slots from availability', function () {
    $this->seed(DatabaseSeeder::class);
    $consultation = ConsultationType::query()
        ->where('title', 'Student visa strategy consultation')
        ->firstOrFail();
    $customer = User::where('email', 'amara@example.com')->firstOrFail();

    $this->actingAs($customer)
        ->get("/customer/appointments/book/{$consultation->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/book-consultation')
            ->where('consultation.title', 'Student visa strategy consultation')
            ->has('slots'),
        );
});

test('services list endpoints paginate results', function () {
    ServiceListing::factory()->count(13)->create();

    $this->get('/services')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/services')
            ->has('services', 12)
            ->where('pagination.total', 13)
            ->where('pagination.lastPage', 2),
        );

    $this->get('/services?page=2')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/services')
            ->has('services', 1)
            ->where('pagination.currentPage', 2),
        );
});

test('services can be filtered by provider type and language', function () {
    $consultant = ProviderAccount::factory()->create(['provider_type' => 'consultant']);
    $agent = ProviderAccount::factory()->create(['provider_type' => 'travel_agent']);

    ServiceListing::factory()->create([
        'provider_account_id' => $consultant->id,
        'languages' => ['English', 'French'],
    ]);
    ServiceListing::factory()->create([
        'provider_account_id' => $agent->id,
        'languages' => ['English', 'Polish'],
    ]);

    $this->get('/services?providerType=travel_agent')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/services')
            ->has('services', 1)
            ->where('services.0.providerId', (string) $agent->id),
        );

    $this->get('/services?language=French')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/services')
            ->has('services', 1)
            ->where('services.0.providerId', (string) $consultant->id),
        );
});

test('services can be filtered to providers with bookable consultations', function () {
    $bookable = ProviderAccount::factory()->create();
    $unbookable = ProviderAccount::factory()->create();

    ServiceListing::factory()->create(['provider_account_id' => $bookable->id]);
    ServiceListing::factory()->create(['provider_account_id' => $unbookable->id]);

    $consultation = ConsultationType::factory()->create([
        'provider_account_id' => $bookable->id,
        'status' => 'active',
    ]);
    ConsultationAvailability::factory()->create([
        'consultation_type_id' => $consultation->id,
        'is_active' => true,
    ]);

    $this->get('/services?availability=available')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/services')
            ->has('services', 1)
            ->where('services.0.providerId', (string) $bookable->id),
        );
});
