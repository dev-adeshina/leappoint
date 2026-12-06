<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Support\MarketplacePresenter;
use App\Support\PaginationPresenter;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MessageController extends Controller
{
    /**
     * Conversations the signed-in customer participates in.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        $conversationPage = Conversation::query()
            ->whereHas('participants', fn ($query) => $query->where('user_id', $user->id))
            ->with(['participants.user', 'messages.sender', 'messages.attachments'])
            ->orderByDesc('updated_at')
            ->paginate(20);

        return Inertia::render('customer/messages', [
            'conversations' => $conversationPage->getCollection()
                ->map(fn (Conversation $conversation) => MarketplacePresenter::conversation($conversation, $user))
                ->all(),
            'pagination' => PaginationPresenter::meta($conversationPage),
        ]);
    }
}
