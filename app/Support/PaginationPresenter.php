<?php

namespace App\Support;

use Illuminate\Pagination\LengthAwarePaginator;

class PaginationPresenter
{
    /**
     * Pagination metadata shared with list pages so they can render
     * previous/next controls without changing the item array shape.
     *
     * @return array{currentPage: int, lastPage: int, perPage: int, total: int, from: int|null, to: int|null, previousPageUrl: string|null, nextPageUrl: string|null}
     */
    public static function meta(LengthAwarePaginator $paginator): array
    {
        return [
            'currentPage' => $paginator->currentPage(),
            'lastPage' => $paginator->lastPage(),
            'perPage' => $paginator->perPage(),
            'total' => $paginator->total(),
            'from' => $paginator->firstItem(),
            'to' => $paginator->lastItem(),
            'previousPageUrl' => $paginator->previousPageUrl(),
            'nextPageUrl' => $paginator->nextPageUrl(),
        ];
    }
}
