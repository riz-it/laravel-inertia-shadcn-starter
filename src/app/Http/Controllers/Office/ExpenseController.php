<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Requests\SalesTableRequest;
use App\Http\Requests\SaveExpenseRequest;
use App\Models\Expense;
use App\Services\ExpenseService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Date;
use Inertia\Inertia;
use Inertia\Response;

final class ExpenseController extends Controller
{
    /** Connects the expense register to its business operations. */
    public function __construct(private readonly ExpenseService $expenses) {}

    /** Displays filtered expenses and the local day for new entries. */
    public function index(SalesTableRequest $request): Response
    {
        $filters = $request->filters();

        return Inertia::render('office/expenses/index', [
            'expenses' => $this->expenses->listing($filters),
            'filters' => $filters,
            'today' => Date::today()->toDateString(),
        ]);
    }

    /** Records an operational expense. */
    public function store(SaveExpenseRequest $request): RedirectResponse
    {
        $this->expenses->save(null, $request->details());

        return $this->saved('Pengeluaran dicatat.');
    }

    /** Corrects the details of an active expense. */
    public function update(SaveExpenseRequest $request, Expense $expense): RedirectResponse
    {
        $this->expenses->save($expense, $request->details());

        return $this->saved('Pengeluaran diperbarui.');
    }

    /** Removes an expense from the active register. */
    public function destroy(Expense $expense): RedirectResponse
    {
        $this->expenses->archive($expense);

        return $this->saved('Pengeluaran diarsipkan.');
    }

    /** Returns an archived expense to the register. */
    public function restore(Expense $expense): RedirectResponse
    {
        $this->expenses->restore($expense);

        return $this->saved('Pengeluaran dipulihkan.');
    }

    /** Permanently deletes an expense from the archive. */
    public function forceDelete(Expense $expense): RedirectResponse
    {
        $this->expenses->purge($expense);

        return $this->saved('Pengeluaran dihapus permanen.');
    }

    /** Returns to the current table state after a successful mutation. */
    private function saved(string $message): RedirectResponse
    {
        Inertia::flash('toast', ['type' => 'success', 'message' => $message]);

        return back();
    }
}
