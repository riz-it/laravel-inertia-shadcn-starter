<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Requests\CheckoutRequest;
use App\Http\Requests\CustomerLookupRequest;
use App\Http\Requests\SalesTableRequest;
use App\Models\Sale;
use App\Models\User;
use App\Services\CheckoutService;
use App\Services\CustomerService;
use App\Services\SalesCatalogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

final class SalesController extends Controller
{
    /** Provides catalog, reporting and checkout operations. */
    public function __construct(private readonly SalesCatalogService $read, private readonly CheckoutService $sales) {}

    /** Provides the cashier with a paginated list of in-stock variants. */
    public function create(SalesTableRequest $request): Response
    {
        $filters = $request->filters();

        return Inertia::render('office/sales/create', [
            'variants' => $this->read->variants($filters, checkout: true),
            'filters' => $filters,
            'checkoutKey' => (string) Str::uuid(),
            'methods' => Sale::PAYMENT_METHODS,
        ]);
    }

    /** Returns customer suggestions to the authorized cashier. */
    public function customers(CustomerLookupRequest $request, CustomerService $customers): JsonResponse
    {
        return response()->json($customers->suggestions((string) $request->string('search')), headers: [
            'Cache-Control' => 'private, no-store',
        ]);
    }

    /** Records the complete sale and navigates to the receipt. */
    public function store(CheckoutRequest $request): RedirectResponse
    {
        $cashier = $request->user();
        abort_unless($cashier instanceof User, 403);

        $sale = $this->sales->checkout(
            $cashier,
            (string) $request->string('checkout_key'),
            $request->cart(),
            (string) $request->string('payment_method'),
            $request->integer('paid'),
            (string) $request->string('customer'),
            (string) $request->string('phone'),
        );

        return to_route('office.sales.show', $sale);
    }

    /** Provides a historical receipt and opens WhatsApp with an encoded message. */
    public function show(Sale $sale): Response
    {
        return Inertia::render('office/sales/show', [
            'sale' => $sale->only(['id', 'receipt_html', 'receipt_text', 'voided_at']),
            'whatsapp' => $sale->phone !== null && $sale->voided_at === null
                ? 'https://wa.me/'.$sale->phone.'?text='.rawurlencode($sale->receipt_text)
                : null,
        ]);
    }

    /** Cancels a recorded sale while retaining an audit trail. */
    public function void(Sale $sale): RedirectResponse
    {
        $this->sales->void($sale);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Penjualan dibatalkan dan stok dikembalikan.']);

        return back();
    }

    /** Displays the sales ledger and totals for the selected filters. */
    public function report(SalesTableRequest $request): Response
    {
        $filters = $request->filters();

        return Inertia::render('office/sales/report', [
            ...$this->read->report($filters),
            'timezone' => config('app.timezone'),
            'filters' => $filters,
            'methods' => Sale::PAYMENT_METHODS,
        ]);
    }
}
