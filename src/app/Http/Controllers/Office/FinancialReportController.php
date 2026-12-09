<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Requests\SalesTableRequest;
use App\Services\FinancialReportService;
use App\Services\ReceiptService;
use Illuminate\View\View;
use Inertia\Inertia;
use Inertia\Response;

final class FinancialReportController extends Controller
{
    /** Connects the Office report to the ledger and store identity. */
    public function __construct(
        private readonly FinancialReportService $reports,
        private readonly ReceiptService $receipts,
    ) {}

    /** Displays period totals and one page of matching entries. */
    public function index(SalesTableRequest $request): Response
    {
        $filters = $request->filters();
        $entries = $this->reports->entries($filters['from'], $filters['to'], $filters['search']);

        return Inertia::render('office/financial-report/index', [
            'summary' => $this->reports->summary($entries),
            'entries' => $this->reports->ordered($entries, $filters['sort'], $filters['direction'])
                ->paginate($filters['per_page'], ['*'], 'page', $filters['page'])->withQueryString(),
            'filters' => $filters,
        ]);
    }

    /** Prints the selected period as a summary or a complete ledger. */
    public function print(SalesTableRequest $request, string $mode): View
    {
        $filters = $request->filters();
        $entries = $this->reports->entries($filters['from'], $filters['to'], $filters['search']);

        return view('office.financial-report-print', [
            'shop' => $this->receipts->settings()['name'],
            'filters' => $filters,
            'summary' => $this->reports->summary($entries),
            'entries' => $mode === 'detail'
                ? $this->reports->ordered($entries, $filters['sort'], $filters['direction'])->cursor()
                : null,
        ]);
    }
}
