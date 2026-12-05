<?php

use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\ConsultationBookingController;
use App\Http\Controllers\Customer\OrderController as CustomerOrderController;
use App\Http\Controllers\InquiryController;
use App\Http\Controllers\Provider\AppointmentController as ProviderAppointmentController;
use App\Http\Controllers\Provider\OrderController as ProviderOrderController;
use App\Http\Controllers\ProviderApplicationController;
use App\Http\Controllers\PublicController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

Route::get('/', [PublicController::class, 'home'])->name('home');

// --- Public catalogue (database-backed) ---

Route::get('/services', [PublicController::class, 'services'])->name('services.index');

Route::get('/services/{service}', [PublicController::class, 'serviceShow'])->name('services.show');

Route::get('/services/{service}/inquire', [PublicController::class, 'inquiryForm'])->name('services.inquire');

Route::post('/services/{service}/inquire', [InquiryController::class, 'store'])
    ->middleware('auth')
    ->name('services.inquire.store');

Route::get('/providers', [PublicController::class, 'providers'])->name('providers.index');

Route::get('/providers/{provider}', [PublicController::class, 'providerShow'])->name('providers.show');

Route::inertia('/flights', 'public/flights')->name('flights.index');

Route::inertia('/provider-application', 'public/provider-application')->name('provider-applications.create');

Route::post('/provider-application', [ProviderApplicationController::class, 'store'])
    ->middleware('auth')
    ->name('provider-applications.store');

// --- Separate login/sign-up entry points per service ---
// All variants post to the shared Fortify endpoints; role-based
// post-login routing is enforced server-side in Backend Phase 1.

Route::get('/customer/login', fn (Request $request) => Inertia::render('customer/auth/login', [
    'status' => $request->session()->get('status'),
]))->name('customer.login');

Route::get('/customer/register', fn () => Inertia::render('customer/auth/register', [
    'passwordRules' => Password::defaults()->toPasswordRulesString(),
]))->name('customer.register');

Route::get('/provider/login', fn (Request $request) => Inertia::render('provider/auth/login', [
    'status' => $request->session()->get('status'),
]))->name('provider.login');

Route::get('/provider/register', fn () => Inertia::render('provider/auth/register', [
    'passwordRules' => Password::defaults()->toPasswordRulesString(),
]))->name('provider.register');

Route::get('/admin/login', fn (Request $request) => Inertia::render('admin/auth/login', [
    'status' => $request->session()->get('status'),
]))->name('admin.login');

// Admin accounts are provisioned by the platform owner — this page is an access request, not self-registration.
Route::inertia('/admin/register', 'admin/auth/register')->name('admin.register');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

// --- Customer workspace (signed-in users; data still prototype mocks until Block 4) ---

Route::middleware(['auth', 'verified'])->group(function () {

    Route::inertia('/customer', 'customer/overview')->name('customer.overview');

    Route::get('/customer/orders', [CustomerOrderController::class, 'index'])->name('customer.orders.index');

    Route::get('/customer/orders/{order}', [CustomerOrderController::class, 'show'])->name('customer.orders.show');

    Route::get('/customer/appointments', [AppointmentController::class, 'index'])->name('customer.appointments.index');

    Route::get('/customer/appointments/book/{consultation}', [ConsultationBookingController::class, 'show'])->name('customer.appointments.book');

    Route::post('/customer/appointments/book/{consultation}', [AppointmentController::class, 'store'])->name('customer.appointments.store');

    Route::inertia('/customer/messages', 'customer/messages')->name('customer.messages.index');

    Route::inertia('/customer/bookings', 'customer/bookings')->name('customer.bookings.index');

    Route::inertia('/customer/notifications', 'customer/notifications')->name('customer.notifications.index');

});

// --- Provider workspace (approved providers / admins only) ---

Route::middleware(['auth', 'verified', 'provider'])->group(function () {

    Route::inertia('/provider', 'provider/overview')->name('provider.overview');

    Route::inertia('/provider/inquiries', 'provider/inquiries')->name('provider.inquiries.index');

    Route::get('/provider/inquiries/{inquiry}', function (string $inquiry) {
        return Inertia::render('provider/inquiry-detail', [
            'inquiryId' => $inquiry,
        ]);
    })->name('provider.inquiries.show');

    Route::get('/provider/orders', [ProviderOrderController::class, 'index'])->name('provider.orders.index');

    Route::get('/provider/orders/{order}', [ProviderOrderController::class, 'show'])->name('provider.orders.show');

    Route::patch('/provider/orders/milestones/{milestone}', [ProviderOrderController::class, 'updateMilestone'])->name('provider.milestones.update');

    Route::post('/provider/orders/{order}/customer-update', [ProviderOrderController::class, 'storeCustomerUpdate'])->name('provider.orders.customer-update');

    Route::post('/provider/orders/{order}/internal-note', [ProviderOrderController::class, 'storeInternalNote'])->name('provider.orders.internal-note');

    Route::get('/provider/appointments', [ProviderAppointmentController::class, 'index'])->name('provider.appointments.index');

    Route::post('/provider/appointments/consultation-types', [ProviderAppointmentController::class, 'storeType'])->name('provider.consultation-types.store');

    Route::patch('/provider/appointments/{appointment}', [ProviderAppointmentController::class, 'update'])->name('provider.appointments.update');

    Route::inertia('/provider/clients', 'provider/clients')->name('provider.clients.index');

    Route::get('/provider/clients/{client}', function (string $client) {
        return Inertia::render('provider/client-detail', [
            'clientId' => $client,
        ]);
    })->name('provider.clients.show');

    Route::inertia('/provider/bookings', 'provider/bookings')->name('provider.bookings.index');

    Route::inertia('/provider/messages', 'provider/messages')->name('provider.messages.index');

    Route::inertia('/provider/services', 'provider/services')->name('provider.services.index');

    Route::inertia('/provider/team', 'provider/team')->name('provider.team.index');

});

// --- Admin workspace (platform administrators only) ---

Route::middleware(['auth', 'verified', 'admin'])->group(function () {

    Route::inertia('/admin', 'admin/overview')->name('admin.overview');

    Route::inertia('/admin/provider-applications', 'admin/provider-applications')->name('admin.provider-applications.index');

    Route::get('/admin/provider-applications/{application}', function (string $application) {
        return Inertia::render('admin/provider-application-detail', [
            'applicationId' => $application,
        ]);
    })->name('admin.provider-applications.show');

    Route::inertia('/admin/providers', 'admin/providers')->name('admin.providers.index');

    Route::inertia('/admin/users', 'admin/users')->name('admin.users.index');

    Route::inertia('/admin/listings', 'admin/listings')->name('admin.listings.index');

    Route::inertia('/admin/orders', 'admin/orders')->name('admin.orders.index');

    Route::inertia('/admin/payments', 'admin/payments')->name('admin.payments.index');

    Route::inertia('/admin/support', 'admin/support')->name('admin.support.index');

    Route::get('/admin/support/{case}', function (string $case) {
        return Inertia::render('admin/support-detail', [
            'caseId' => $case,
        ]);
    })->name('admin.support.show');

    Route::inertia('/admin/categories', 'admin/categories')->name('admin.categories.index');

    Route::inertia('/admin/workflow-templates', 'admin/categories')->name('admin.workflow-templates.index');

    Route::inertia('/admin/audit', 'admin/audit')->name('admin.audit.index');

});

require __DIR__.'/settings.php';
