<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ServiceOrder;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $query = $request->query('q', '');

        $orderPage = ServiceOrder::query()
            ->with(['customer', 'providerAccount.profile', 'serviceListing', 'payments'])
            ->when($query !== '', fn ($builder) => $builder->where(function ($inner) use ($query) {
                $inner->where('order_number', 'like', "%{$query}%")
                    ->orWhereHas('customer', fn ($customer) => $customer->where('name', 'like', "%{$query}%"))
                    ->orWhereHas('serviceListing', fn ($listing) => $listing->where('name', 'like', "%{$query}%"));
            }))
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('admin/orders', [
            'orders' => $orderPage->getCollection()
                ->map(fn (ServiceOrder $order) => MarketplacePresenter::order($order))
                ->all(),
            'pagination' => PaginationPresenter::meta($orderPage),
            'query' => $query,
        ]);
    }
}
