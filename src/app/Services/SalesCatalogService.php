<?php

namespace App\Services;

use App\Models\ProductVariant;
use App\Models\Sale;
use App\Support\WhatsappNumber;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Date;

final class SalesCatalogService
{
    /**
     * Lists stock or the currently sellable catalog.
     *
     * @param  array{search:string,sort:string,direction:'asc'|'desc',page:int,per_page:int,archived:string}  $filters
     * @return LengthAwarePaginator<int, ProductVariant>
     */
    public function variants(array $filters, bool $checkout = false): LengthAwarePaginator
    {
        $query = ProductVariant::query();

        if ($checkout) {
            $query->where('stock', '>', 0);
        } elseif ($filters['archived'] === 'yes') {
            $query->onlyTrashed();
        }

        if ($filters['search'] !== '') {
            $search = '%'.mb_strtolower($filters['search']).'%';
            $query->where(function (Builder $query) use ($search): void {
                $query->whereRaw('LOWER(name) LIKE ?', [$search])
                    ->orWhereRaw('LOWER(sku) LIKE ?', [$search])
                    ->orWhereRaw('LOWER(size) LIKE ?', [$search])
                    ->orWhereRaw('LOWER(color) LIKE ?', [$search]);
            });
        }

        $sort = in_array($filters['sort'], ['sku', 'name', 'size', 'color', 'stock', 'price'], true) ? $filters['sort'] : 'name';

        return $query->orderBy($sort, $filters['sort'] === $sort ? $filters['direction'] : 'asc')->orderBy('id')
            ->paginate($filters['per_page'], ['*'], 'page', $filters['page']);
    }

    /**
     * Finds recent customer details from completed sales, deduplicated by phone or name.
     *
     * @return list<array{id:int,name:string|null,phone:string|null}>
     */
    public function customers(string $search): array
    {
        $pattern = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($search)).'%';
        $phone = WhatsappNumber::normalize($search);
        $matches = Sale::query()->whereNull('voided_at')
            ->where(function (Builder $query) use ($pattern, $phone): void {
                $query->whereRaw("LOWER(customer) LIKE ? ESCAPE '!'", [$pattern]);

                if (ctype_digit($phone)) {
                    $query->orWhere('phone', 'like', '%'.$phone.'%');
                }
            })
            ->selectRaw('MAX(id)')
            ->groupByRaw('phone, CASE WHEN phone IS NULL THEN LOWER(customer) END');

        $sales = Sale::query()->whereIn('id', $matches)->orderByDesc('id')->limit(8)
            ->get(['id', 'customer', 'phone']);
        $customers = [];

        foreach ($sales as $sale) {
            $customers[] = ['id' => $sale->id, 'name' => $sale->customer, 'phone' => $sale->phone];
        }

        return $customers;
    }

    /**
     * Applies the same filters to the report totals and its transaction table.
     *
     * @param  array{search:string,sort:string,direction:'asc'|'desc',page:int,per_page:int,from:string,to:string,method:string}  $filters
     * @return array{sales:LengthAwarePaginator<int, Sale>,summary:array{revenue:int,sales:int}}
     */
    public function report(array $filters): array
    {
        $query = Sale::query();

        if ($filters['from'] !== '') {
            $query->where('created_at', '>=', $filters['from'].' 00:00:00');
        }

        if ($filters['to'] !== '') {
            $query->where('created_at', '<', Date::parse($filters['to'])->addDay()->startOfDay());
        }

        if ($filters['method'] !== '') {
            $query->where('payment_method', $filters['method']);
        }

        if ($filters['search'] !== '') {
            $search = mb_strtolower($filters['search']);
            $receipt = preg_replace('/^pos-/', '', $search) ?? $search;

            $query->where(function (Builder $query) use ($search, $receipt): void {
                $query->whereRaw('LOWER(customer) LIKE ?', ['%'.$search.'%']);

                if (ctype_digit($receipt)) {
                    $query->orWhere('id', (int) $receipt);
                }
            });
        }

        $summary = $this->summary($query);
        $sort = in_array($filters['sort'], ['id', 'created_at', 'payment_method', 'total'], true) ? $filters['sort'] : 'created_at';

        return [
            'summary' => $summary,
            'sales' => $query->select(['id', 'customer', 'payment_method', 'total', 'created_at', 'voided_at'])
                ->orderBy($sort, $filters['sort'] === $sort ? $filters['direction'] : 'desc')->orderByDesc('id')
                ->paginate($filters['per_page'], ['*'], 'page', $filters['page']),
        ];
    }

    /** @return array{revenue:int,sales:int} */
    public function today(): array
    {
        $today = Date::today();

        return $this->summary(Sale::query()->where('created_at', '>=', $today)->where('created_at', '<', $today->addDay()));
    }

    /** @return array{variants:int,lowStock:int} */
    public function stockSummary(): array
    {
        return ['variants' => ProductVariant::query()->count(), 'lowStock' => ProductVariant::query()->where('stock', '<=', 5)->count()];
    }

    /**
     * Totals completed sales only, retaining cancelled transactions in the report table.
     *
     * @param  Builder<Sale>  $query
     * @return array{revenue:int,sales:int}
     */
    private function summary(Builder $query): array
    {
        $completed = (clone $query)->whereNull('voided_at');
        $sum = $completed->sum('total');

        return ['revenue' => (int) $sum, 'sales' => $completed->count()];
    }
}
