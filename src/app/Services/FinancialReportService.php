<?php

namespace App\Services;

use App\Models\Expense;
use App\Models\Sale;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;

final class FinancialReportService
{
    /** Combines completed sale receipts and active expenses for the selected period. */
    public function entries(string $from, string $to, string $search): Builder
    {
        $sales = Sale::query()->whereNull('voided_at');
        $expenses = Expense::query();

        if ($from !== '') {
            $sales->where('created_at', '>=', $from.' 00:00:00');
            $expenses->where('spent_on', '>=', $from);
        }

        if ($to !== '') {
            $sales->where('created_at', '<', Date::parse($to)->addDay()->startOfDay());
            $expenses->where('spent_on', '<=', $to);
        }

        $entries = $sales->selectRaw("id, DATE(created_at) AS entry_date, 'sale' AS kind, COALESCE(customer, 'Umum') AS description, total AS amount")
            ->toBase()
            ->unionAll($expenses->selectRaw("id, spent_on AS entry_date, 'expense' AS kind, description, amount")->toBase());

        $query = DB::query()->fromSub($entries, 'entries');

        if ($search !== '') {
            $query->whereRaw('LOWER(description) LIKE ?', ['%'.mb_strtolower($search).'%']);
        }

        return $query;
    }

    /**
     * Totals matching entries across the entire period, independent of pagination.
     *
     * @return array{income:int,expenses:int,balance:int}
     */
    public function summary(Builder $entries): array
    {
        $totals = (clone $entries)
            ->selectRaw("COALESCE(SUM(CASE WHEN kind = 'sale' THEN amount ELSE 0 END), 0) AS income")
            ->selectRaw("COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount ELSE 0 END), 0) AS expenses")
            ->first();
        $incomeAmount = $totals->income ?? null;
        $expenseAmount = $totals->expenses ?? null;
        $income = is_numeric($incomeAmount) ? (int) $incomeAmount : 0;
        $expenses = is_numeric($expenseAmount) ? (int) $expenseAmount : 0;

        return ['income' => $income, 'expenses' => $expenses, 'balance' => $income - $expenses];
    }

    /**
     * Orders ledger entries by a supported column with stable pagination.
     *
     * @param  'asc'|'desc'  $direction
     */
    public function ordered(Builder $entries, string $sort, string $direction): Builder
    {
        $column = in_array($sort, ['entry_date', 'kind', 'description', 'amount'], true) ? $sort : 'entry_date';

        return $entries->orderBy($column, $direction)->orderBy('kind')->orderByDesc('id');
    }
}
