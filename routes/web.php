<?php

use App\Http\Controllers\Admin\AuditController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\CommissionController as AdminCommissionController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\ListingController as AdminListingController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\PaymentController as AdminPaymentController;
use App\Http\Controllers\Admin\PayoutController as AdminPayoutController;
use App\Http\Controllers\Admin\ProviderApplicationController as AdminProviderApplicationController;
use App\Http\Controllers\Admin\ProviderController as AdminProviderController;
use App\Http\Controllers\Admin\ReviewController as AdminReviewController;
use App\Http\Controllers\Admin\SupportController as AdminSupportController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\AttachmentController;
use App\Http\Controllers\ConsultationBookingController;
use App\Http\Controllers\Customer\DashboardController as CustomerDashboardController;
use App\Http\Controllers\Customer\FlightBookingController as CustomerFlightBookingController;
use App\Http\Controllers\Customer\InquiryController as CustomerInquiryController;
use App\Http\Controllers\Customer\MessageController as CustomerMessageController;
use App\Http\Controllers\Customer\NotificationController;
use App\Http\Controllers\Customer\OrderController as CustomerOrderController;
use App\Http\Controllers\Customer\QuoteController;
use App\Http\Controllers\Customer\ReviewController as CustomerReviewController;
use App\Http\Controllers\Customer\StayBookingController as CustomerStayBookingController;
use App\Http\Controllers\DuffelWebhookController;
use App\Http\Controllers\FlightSearchController;
use App\Http\Controllers\InquiryController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\OrderExportController;
use App\Http\Controllers\PaymentCallbackController;
use App\Http\Controllers\PaymentCheckoutController;
use App\Http\Controllers\PaymentWebhookController;
use App\Http\Controllers\Provider\AppointmentController as ProviderAppointmentController;
use App\Http\Controllers\Provider\ClientController;
use App\Http\Controllers\Provider\DashboardController as ProviderDashboardController;
use App\Http\Controllers\Provider\FlightBookingController as ProviderFlightBookingController;
use App\Http\Controllers\Provider\InquiryController as ProviderInquiryController;
use App\Http\Controllers\Provider\MessageController as ProviderMessageController;
use App\Http\Controllers\Provider\NotificationController as ProviderNotificationController;
use App\Http\Controllers\Provider\OrderController as ProviderOrderController;
use App\Http\Controllers\Provider\PayoutController as ProviderPayoutController;
use App\Http\Controllers\Provider\ReviewController as ProviderReviewController;
use App\Http\Controllers\Provider\ServiceController as ProviderServiceController;
use App\Http\Controllers\Provider\StayBookingController as ProviderStayBookingController;
use App\Http\Controllers\Provider\TeamController;
use App\Http\Controllers\Provider\WorkflowTemplateController as ProviderWorkflowTemplateController;
use App\Http\Controllers\ProviderApplicationController;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\PurchaseController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use App\Http\Controllers\StaySearchController;
use App\Http\Controllers\SupportController;
use App\Support\WorkspaceUrl;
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

// --- Payment gateway webhooks/callback (provider selected by config) ---

Route::post('/webhooks/payments/{gateway}', [PaymentWebhookController::class, 'handle'])->name('payments.webhook');

Route::get('/payments/callback', [PaymentCallbackController::class, 'handle'])->name('payments.callback');

Route::post('/webhooks/duffel', [DuffelWebhookController::class, 'handle'])->name('duffel.webhook');

Route::get('/attachments/{attachment}/download', [AttachmentController::class, 'download'])
    ->middleware(['auth', 'verified'])
    ->name('attachments.download');

Route::get('/flights', [FlightSearchController::class, 'index'])->name('flights.index');
Route::get('/flights/airports', [FlightSearchController::class, 'airports'])->name('flights.airports')->middleware('throttle:60,1');

Route::get('/stays', [StaySearchController::class, 'index'])->name('stays.index');

Route::get('/stays/{searchResultId}/rates', [StaySearchController::class, 'rates'])->name('stays.rates');

Route::get('/provider-application', [ProviderApplicationController::class, 'create'])->name('provider-applications.create');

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
]))->middleware('admin.ip')->name('admin.login');

// Admin accounts are provisioned by the platform owner — this page is an access request, not self-registration.
Route::inertia('/admin/register', 'admin/auth/register')->middleware('admin.ip')->name('admin.register');

Route::middleware(['auth', 'verified'])->group(function () {
    // Post-login entry point: Fortify's configured home (email-verification
    // and password-reset redirects, authenticated visits to /login) and any
    // stale intended URL land here — dispatch each user to their workspace
    // (admin -> /admin, approved provider -> /provider, customer -> /customer)
    // instead of rendering a generic dashboard page.
    Route::get('dashboard', function (Request $request) {
        return redirect()->to(WorkspaceUrl::for($request->user()));
    })->name('dashboard');
});

// --- Customer workspace (signed-in users; data still prototype mocks until Block 4) ---

Route::middleware(['auth', 'verified'])->group(function () {

    Route::get('/customer', [CustomerDashboardController::class, 'index'])->name('customer.overview');

    Route::post('/services/{service}/purchase', [PurchaseController::class, 'store'])->name('services.purchase');

    Route::get('/customer/orders', [CustomerOrderController::class, 'index'])->name('customer.orders.index');

    Route::get('/customer/orders/{order}', [CustomerOrderController::class, 'show'])->name('customer.orders.show');

    Route::get('/customer/orders/{order}/export', OrderExportController::class)->name('customer.orders.export');

    Route::get('/customer/inquiries/{inquiry}', [CustomerInquiryController::class, 'show'])->name('customer.inquiries.show');

    Route::post('/customer/quotes/{quote}/accept', [QuoteController::class, 'accept'])->name('customer.quotes.accept');

    Route::post('/customer/quotes/{quote}/decline', [QuoteController::class, 'decline'])->name('customer.quotes.decline');

    Route::get('/customer/appointments', [AppointmentController::class, 'index'])->name('customer.appointments.index');

    Route::get('/customer/appointments/book/{consultation}', [ConsultationBookingController::class, 'show'])->name('customer.appointments.book');

    Route::post('/customer/appointments/book/{consultation}', [AppointmentController::class, 'store'])->name('customer.appointments.store');

    Route::post('/customer/appointments/{appointment}/cancel', [AppointmentController::class, 'cancel'])->name('customer.appointments.cancel');

    Route::post('/customer/appointments/{appointment}/reschedule', [AppointmentController::class, 'requestReschedule'])->name('customer.appointments.reschedule');

    Route::post('/customer/reviews', [CustomerReviewController::class, 'store'])->name('customer.reviews.store');

    Route::get('/customer/messages', [CustomerMessageController::class, 'index'])->name('customer.messages.index');

    Route::post('/customer/messages/{conversation}', [MessageController::class, 'store'])->name('customer.messages.store');

    Route::post('/customer/messages/{conversation}/read', [MessageController::class, 'markRead'])->name('customer.messages.read');

    Route::get('/customer/bookings', [CustomerFlightBookingController::class, 'index'])->name('customer.bookings.index');

    Route::get('/customer/bookings/{flightBooking}', [CustomerFlightBookingController::class, 'show'])->name('customer.bookings.show');

    Route::get('/customer/flights/book/{offer}', [CustomerFlightBookingController::class, 'book'])->name('customer.flights.book');

    Route::post('/customer/flights/book/{offer}', [CustomerFlightBookingController::class, 'store'])->name('customer.flights.store');

    Route::post('/customer/bookings/{flightBooking}/cancel', [CustomerFlightBookingController::class, 'cancel'])->name('customer.bookings.cancel');

    Route::post('/customer/bookings/{flightBooking}/sync', [CustomerFlightBookingController::class, 'sync'])->name('customer.bookings.sync');

    Route::get('/customer/stays/book/{rate}', [CustomerStayBookingController::class, 'book'])->name('customer.stays.book');

    Route::post('/customer/stays/book/{rate}', [CustomerStayBookingController::class, 'store'])->name('customer.stays.store');

    Route::get('/customer/stays/{hotelBooking}', [CustomerStayBookingController::class, 'show'])->name('customer.stays.show');

    Route::post('/customer/stays/{hotelBooking}/cancel', [CustomerStayBookingController::class, 'cancel'])->name('customer.stays.cancel');

    Route::post('/customer/stays/{hotelBooking}/sync', [CustomerStayBookingController::class, 'sync'])->name('customer.stays.sync');

    Route::get('/customer/support', [SupportController::class, 'index'])->name('customer.support.index');

    Route::post('/customer/support', [SupportController::class, 'store'])->name('customer.support.store');

    Route::get('/customer/support/{case}', [SupportController::class, 'show'])->name('customer.support.show');

    Route::post('/customer/support/{case}/reply', [SupportController::class, 'reply'])->name('customer.support.reply');

    Route::get('/customer/notifications', [NotificationController::class, 'index'])->name('customer.notifications.index');

    Route::get('/customer/payments/{payment}/checkout', [PaymentCheckoutController::class, 'checkout'])->name('customer.payments.checkout');

    Route::post('/customer/notifications/read-all', [NotificationController::class, 'markAllRead'])->name('customer.notifications.read-all');

    Route::get('/customer/security', [SecurityController::class, 'edit'])->defaults('workspace', 'customer')->name('customer.security');

    Route::get('/customer/profile', [ProfileController::class, 'edit'])->defaults('workspace', 'customer')->name('customer.profile');

});

// --- Provider workspace (approved providers / admins only) ---

Route::middleware(['auth', 'verified', 'provider'])->group(function () {

    Route::get('/provider', [ProviderDashboardController::class, 'index'])->name('provider.overview');

    Route::get('/provider/inquiries', [ProviderInquiryController::class, 'index'])->name('provider.inquiries.index');

    Route::get('/provider/inquiries/{inquiry}', [ProviderInquiryController::class, 'show'])->name('provider.inquiries.show');

    Route::post('/provider/inquiries/{inquiry}/quote', [ProviderInquiryController::class, 'storeQuote'])->name('provider.inquiries.quote');

    Route::get('/provider/payouts', [ProviderPayoutController::class, 'index'])->name('provider.payouts.index');

    Route::get('/provider/orders', [ProviderOrderController::class, 'index'])->name('provider.orders.index');

    Route::get('/provider/orders/{order}', [ProviderOrderController::class, 'show'])->name('provider.orders.show');

    Route::get('/provider/orders/{order}/export', OrderExportController::class)->name('provider.orders.export');

    Route::patch('/provider/orders/milestones/{milestone}', [ProviderOrderController::class, 'updateMilestone'])->name('provider.milestones.update');

    Route::post('/provider/orders/milestones/{milestone}/attachments', [ProviderOrderController::class, 'storeMilestoneAttachment'])->name('provider.milestones.attachments.store');

    Route::post('/provider/orders/{order}/customer-update', [ProviderOrderController::class, 'storeCustomerUpdate'])->name('provider.orders.customer-update');

    Route::post('/provider/orders/{order}/internal-note', [ProviderOrderController::class, 'storeInternalNote'])->name('provider.orders.internal-note');

    Route::get('/provider/appointments', [ProviderAppointmentController::class, 'index'])->name('provider.appointments.index');

    Route::post('/provider/appointments/consultation-types', [ProviderAppointmentController::class, 'storeType'])->name('provider.consultation-types.store');

    Route::patch('/provider/appointments/{appointment}', [ProviderAppointmentController::class, 'update'])->name('provider.appointments.update');

    Route::patch('/provider/appointments/{appointment}/reschedule', [ProviderAppointmentController::class, 'reschedule'])->name('provider.appointments.reschedule');

    Route::post('/provider/appointments/availability', [ProviderAppointmentController::class, 'storeAvailability'])->name('provider.availability.store');

    Route::patch('/provider/appointments/availability/{availability}', [ProviderAppointmentController::class, 'updateAvailability'])->name('provider.availability.update');

    Route::delete('/provider/appointments/availability/{availability}', [ProviderAppointmentController::class, 'destroyAvailability'])->name('provider.availability.destroy');

    Route::get('/provider/clients', [ClientController::class, 'index'])->name('provider.clients.index');

    Route::post('/provider/clients', [ClientController::class, 'store'])->name('provider.clients.store');

    Route::get('/provider/clients/{client}', [ClientController::class, 'show'])->name('provider.clients.show');

    Route::patch('/provider/clients/{client}', [ClientController::class, 'update'])->name('provider.clients.update');

    Route::get('/provider/flights', [FlightSearchController::class, 'providerIndex'])->name('provider.flights.index');

    Route::get('/provider/flights/book/{offer}', [ProviderFlightBookingController::class, 'book'])->name('provider.flights.book');

    Route::post('/provider/flights/book/{offer}', [ProviderFlightBookingController::class, 'store'])->name('provider.flights.store');

    Route::get('/provider/bookings', [ProviderFlightBookingController::class, 'index'])->name('provider.bookings.index');

    Route::get('/provider/bookings/{flightBooking}', [ProviderFlightBookingController::class, 'show'])->name('provider.bookings.show');

    Route::post('/provider/bookings/{flightBooking}/cancel', [ProviderFlightBookingController::class, 'cancel'])->name('provider.bookings.cancel');

    Route::post('/provider/bookings/{flightBooking}/sync', [ProviderFlightBookingController::class, 'sync'])->name('provider.bookings.sync');

    Route::get('/provider/stays', [StaySearchController::class, 'providerIndex'])->name('provider.stays.index');

    Route::get('/provider/stays/{searchResultId}/rates', [StaySearchController::class, 'providerRates'])->name('provider.stays.rates');

    Route::get('/provider/stays/book/{rate}', [ProviderStayBookingController::class, 'book'])->name('provider.stays.book');

    Route::post('/provider/stays/book/{rate}', [ProviderStayBookingController::class, 'store'])->name('provider.stays.store');

    Route::get('/provider/stays/{hotelBooking}', [ProviderStayBookingController::class, 'show'])->name('provider.stays.show');

    Route::post('/provider/stays/{hotelBooking}/cancel', [ProviderStayBookingController::class, 'cancel'])->name('provider.stays.cancel');

    Route::post('/provider/stays/{hotelBooking}/sync', [ProviderStayBookingController::class, 'sync'])->name('provider.stays.sync');

    Route::get('/provider/messages', [ProviderMessageController::class, 'index'])->name('provider.messages.index');

    Route::post('/provider/messages/{conversation}', [MessageController::class, 'store'])->name('provider.messages.store');

    Route::post('/provider/messages/{conversation}/read', [MessageController::class, 'markRead'])->name('provider.messages.read');

    Route::get('/provider/services', [ProviderServiceController::class, 'index'])->name('provider.services.index');

    Route::patch('/provider/profile/{provider}', [ProviderServiceController::class, 'updateProfile'])->name('provider.profile.update');

    Route::post('/provider/services', [ProviderServiceController::class, 'storeListing'])->name('provider.services.store');

    Route::patch('/provider/services/{listing}', [ProviderServiceController::class, 'updateListing'])->name('provider.services.update');

    Route::get('/provider/workflow-templates', [ProviderWorkflowTemplateController::class, 'index'])->name('provider.workflow-templates.index');

    Route::post('/provider/workflow-templates', [ProviderWorkflowTemplateController::class, 'store'])->name('provider.workflow-templates.store');

    Route::patch('/provider/workflow-templates/{template}', [ProviderWorkflowTemplateController::class, 'update'])->name('provider.workflow-templates.update');

    Route::post('/provider/orders/{order}/apply-template', [ProviderWorkflowTemplateController::class, 'apply'])->name('provider.orders.apply-template');

    Route::get('/provider/support', [SupportController::class, 'index'])->name('provider.support.index');

    Route::post('/provider/support', [SupportController::class, 'store'])->name('provider.support.store');

    Route::get('/provider/support/{case}', [SupportController::class, 'show'])->name('provider.support.show');

    Route::post('/provider/support/{case}/reply', [SupportController::class, 'reply'])->name('provider.support.reply');

    Route::get('/provider/notifications', [ProviderNotificationController::class, 'index'])->name('provider.notifications.index');

    Route::post('/provider/notifications/read-all', [ProviderNotificationController::class, 'markAllRead'])->name('provider.notifications.read-all');

    Route::get('/provider/security', [SecurityController::class, 'edit'])->defaults('workspace', 'provider')->name('provider.security');

    Route::get('/provider/profile', [ProfileController::class, 'edit'])->defaults('workspace', 'provider')->name('provider.profile');

    Route::get('/provider/reviews', [ProviderReviewController::class, 'index'])->name('provider.reviews.index');

    Route::post('/provider/reviews/{review}/respond', [ProviderReviewController::class, 'respond'])->name('provider.reviews.respond');

    Route::get('/provider/team', [TeamController::class, 'index'])->name('provider.team.index');

    Route::post('/provider/team', [TeamController::class, 'store'])->name('provider.team.store');

    Route::patch('/provider/team/{member}', [TeamController::class, 'updateRole'])->name('provider.team.update');

});

// --- Admin workspace (platform administrators only) ---

Route::middleware(['admin.ip', 'auth', 'verified', 'admin'])->group(function () {

    Route::get('/admin', [AdminDashboardController::class, 'index'])->name('admin.overview');

    Route::get('/admin/provider-applications', [AdminProviderApplicationController::class, 'index'])->name('admin.provider-applications.index');

    Route::get('/admin/provider-applications/{application}', [AdminProviderApplicationController::class, 'show'])->name('admin.provider-applications.show');

    Route::post('/admin/provider-applications/{application}/review', [AdminProviderApplicationController::class, 'review'])->name('admin.provider-applications.review');

    Route::get('/admin/providers', [AdminProviderController::class, 'index'])->name('admin.providers.index');

    Route::patch('/admin/providers/{provider}/status', [AdminProviderController::class, 'updateStatus'])->name('admin.providers.update-status');

    Route::get('/admin/users', [AdminUserController::class, 'index'])->name('admin.users.index');

    Route::patch('/admin/users/{user}/status', [AdminUserController::class, 'updateStatus'])->name('admin.users.update-status');

    Route::get('/admin/listings', [AdminListingController::class, 'index'])->name('admin.listings.index');

    Route::patch('/admin/listings/{listing}/status', [AdminListingController::class, 'updateStatus'])->name('admin.listings.update-status');

    Route::get('/admin/orders', [AdminOrderController::class, 'index'])->name('admin.orders.index');

    Route::get('/admin/orders/{order}/export', OrderExportController::class)->name('admin.orders.export');

    Route::get('/admin/payments', [AdminPaymentController::class, 'index'])->name('admin.payments.index');

    Route::get('/admin/commissions', [AdminCommissionController::class, 'index'])->name('admin.commissions.index');

    Route::post('/admin/payments/{payment}/refund', [AdminPaymentController::class, 'refund'])->name('admin.payments.refund');

    Route::get('/admin/payouts', [AdminPayoutController::class, 'index'])->name('admin.payouts.index');

    Route::post('/admin/payouts', [AdminPayoutController::class, 'store'])->name('admin.payouts.store');

    Route::patch('/admin/payouts/{payout}/status', [AdminPayoutController::class, 'updateStatus'])->name('admin.payouts.update-status');

    Route::get('/admin/support', [AdminSupportController::class, 'index'])->name('admin.support.index');

    Route::get('/admin/reviews', [AdminReviewController::class, 'index'])->name('admin.reviews.index');

    Route::patch('/admin/reviews/{review}/status', [AdminReviewController::class, 'updateStatus'])->name('admin.reviews.update-status');

    Route::get('/admin/support/{case}', [AdminSupportController::class, 'show'])->name('admin.support.show');

    Route::post('/admin/support/{case}/reply', [AdminSupportController::class, 'reply'])->name('admin.support.reply');

    Route::patch('/admin/support/{case}/status', [AdminSupportController::class, 'updateStatus'])->name('admin.support.update-status');

    Route::get('/admin/categories', [CategoryController::class, 'index'])->name('admin.categories.index');

    Route::post('/admin/categories', [CategoryController::class, 'storeCategory'])->name('admin.categories.store');

    Route::patch('/admin/categories/{category}', [CategoryController::class, 'updateCategory'])->name('admin.categories.update');

    Route::get('/admin/workflow-templates', [CategoryController::class, 'templates'])->name('admin.workflow-templates.index');

    Route::post('/admin/workflow-templates', [CategoryController::class, 'storeTemplate'])->name('admin.workflow-templates.store');

    Route::patch('/admin/workflow-templates/{template}', [CategoryController::class, 'updateTemplate'])->name('admin.workflow-templates.update');

    Route::get('/admin/audit', [AuditController::class, 'index'])->name('admin.audit.index');

    Route::get('/admin/security', [SecurityController::class, 'edit'])->defaults('workspace', 'admin')->name('admin.security');

    Route::get('/admin/profile', [ProfileController::class, 'edit'])->defaults('workspace', 'admin')->name('admin.profile');

});

require __DIR__.'/settings.php';
