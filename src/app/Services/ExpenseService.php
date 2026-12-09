<?php

namespace App\Services;

use App\Models\Expense;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

final class ExpenseService
{
    /**
     * Lists expenses with server-side filtering and sorting.
     *
     * @param  array{search:string,sort:string,direction:'asc'|'desc',page:int,per_page:int,archived:string,from:string,to:string}  $filters
     * @return LengthAwarePaginator<int, Expense>
     */
    public function listing(array $filters): LengthAwarePaginator
    {
        $query = Expense::query();

        if ($filters['archived'] === 'yes') {
            $query->onlyTrashed();
        }

        if ($filters['search'] !== '') {
            $query->whereRaw('LOWER(description) LIKE ?', ['%'.mb_strtolower($filters['search']).'%']);
        }

        if ($filters['from'] !== '') {
            $query->where('spent_on', '>=', $filters['from']);
        }

        if ($filters['to'] !== '') {
            $query->where('spent_on', '<=', $filters['to']);
        }

        $sort = in_array($filters['sort'], ['spent_on', 'description', 'amount'], true) ? $filters['sort'] : 'spent_on';

        return $query->orderBy($sort, $filters['direction'])->orderByDesc('id')
            ->paginate($filters['per_page'], ['*'], 'page', $filters['page'])->withQueryString();
    }

    /**
     * Saves the expense and its model activity in one transaction.
     *
     * @param  array{spent_on:string,description:string,amount:int}  $details
     */
    public function save(?Expense $expense, array $details): void
    {
        DB::transaction(function () use ($expense, $details): void {
            $record = $expense === null ? new Expense : Expense::query()->lockForUpdate()->findOrFail($expense->id);
            $record->fill($details)->save();
        });
    }

    /** Archives an active expense. */
    public function archive(Expense $expense): void
    {
        DB::transaction(fn () => Expense::query()->lockForUpdate()->findOrFail($expense->id)->delete());
    }

    /** Restores an archived expense. */
    public function restore(Expense $expense): void
    {
        DB::transaction(fn () => Expense::onlyTrashed()->lockForUpdate()->findOrFail($expense->id)->restore());
    }

    /** Permanently removes an archived expense and records the operation. */
    public function purge(Expense $expense): void
    {
        DB::transaction(function () use ($expense): void {
            $record = Expense::onlyTrashed()->lockForUpdate()->findOrFail($expense->id);
            activity('expenses')->performedOn($record)->event('force-deleted')->log('force-deleted');
            $record->forceDelete();
        });
    }
}
