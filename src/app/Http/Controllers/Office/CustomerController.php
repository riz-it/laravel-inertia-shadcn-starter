<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Requests\SalesTableRequest;
use App\Http\Requests\SaveCustomerRequest;
use App\Models\Customer;
use App\Services\CustomerService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class CustomerController extends Controller
{
    /** Wires customer reads and mutations. */
    public function __construct(private readonly CustomerService $customers) {}

    /** Displays the paginated customer directory. */
    public function index(SalesTableRequest $request): Response
    {
        $filters = $request->filters();

        return Inertia::render('office/customers/index', [
            'customers' => $this->customers->paginate($filters),
            'filters' => $filters,
        ]);
    }

    /** Adds a customer to the directory. */
    public function store(SaveCustomerRequest $request): RedirectResponse
    {
        $this->customers->save(null, $request->details());

        return $this->saved('Pelanggan ditambahkan.');
    }

    /** Updates the selected customer's biodata. */
    public function update(SaveCustomerRequest $request, Customer $customer): RedirectResponse
    {
        $this->customers->save($customer, $request->details());

        return $this->saved('Pelanggan diperbarui.');
    }

    /** Archives the selected customer. */
    public function destroy(Customer $customer): RedirectResponse
    {
        $this->customers->archive($customer);

        return $this->saved('Pelanggan diarsipkan.');
    }

    /** Restores the selected customer to the active directory. */
    public function restore(Customer $customer): RedirectResponse
    {
        $this->customers->restore($customer);

        return $this->saved('Pelanggan dipulihkan.');
    }

    /** Removes the selected archived contact. */
    public function forceDelete(Customer $customer): RedirectResponse
    {
        $this->customers->purge($customer);

        return $this->saved('Pelanggan dihapus permanen.');
    }

    /** Returns to the same table state with confirmation of the mutation. */
    private function saved(string $message): RedirectResponse
    {
        Inertia::flash('toast', ['type' => 'success', 'message' => $message]);

        return back();
    }
}
