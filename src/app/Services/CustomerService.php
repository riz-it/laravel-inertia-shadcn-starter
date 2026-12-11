<?php

namespace App\Services;

use App\Models\Customer;
use App\Support\WhatsappNumber;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class CustomerService
{
    /**
     * Lists active or archived customers using server-side search and sorting.
     *
     * @param  array{search:string,sort:string,direction:'asc'|'desc',page:int,per_page:int,archived:string}  $filters
     * @return LengthAwarePaginator<int, Customer>
     */
    public function paginate(array $filters): LengthAwarePaginator
    {
        $query = Customer::query();

        if ($filters['archived'] === 'yes') {
            $query->onlyTrashed();
        }

        if ($filters['search'] !== '') {
            $this->search($query, $filters['search'], includeAddress: true);
        }

        $sort = in_array($filters['sort'], ['name', 'phone', 'address'], true) ? $filters['sort'] : 'name';

        return $query->orderBy($sort, $filters['sort'] === $sort ? $filters['direction'] : 'asc')->orderBy('id')
            ->paginate($filters['per_page'], ['id', 'name', 'phone', 'address', 'deleted_at'], 'page', $filters['page'])
            ->withQueryString();
    }

    /**
     * Returns only the contact fields needed for autocomplete at checkout.
     *
     * @return list<array{id:int,name:string|null,phone:string|null}>
     */
    public function suggestions(string $search): array
    {
        $matches = $this->search(Customer::query(), $search)->orderByDesc('id')->limit(8)->get(['id', 'name', 'phone']);
        $suggestions = [];

        foreach ($matches as $customer) {
            $suggestions[] = ['id' => $customer->id, 'name' => $customer->name, 'phone' => $customer->phone];
        }

        return $suggestions;
    }

    /** Saves a contact from a successful checkout, preserving managed biodata and archive status. */
    public function remember(string $name, string $phone): void
    {
        if ($name === '' && $phone === '') {
            return;
        }

        $name = $name !== '' ? $name : null;
        $phone = $phone !== '' ? $phone : null;

        Customer::withTrashed()->firstOrCreate(
            ['identity' => Customer::identity($name, $phone)],
            ['name' => $name, 'phone' => $phone],
        );
    }

    /**
     * Saves biodata and translates duplicate identities into form validation errors.
     *
     * @param  array{name:string|null,phone:string|null,address:string|null}  $details
     */
    public function save(?Customer $customer, array $details): void
    {
        try {
            DB::transaction(function () use ($customer, $details): void {
                $locked = $customer === null ? new Customer : Customer::query()->lockForUpdate()->findOrFail($customer->id);
                $identity = Customer::identity($details['name'], $details['phone']);
                $locked->fill([...$details, 'identity' => $identity]);

                if ($locked->exists && $locked->isDirty()) {
                    activity('customers')->performedOn($locked)
                        ->withProperties(['fields' => array_keys(array_intersect_key($locked->getDirty(), $details))])
                        ->log('Biodata pelanggan diperbarui');
                }

                $locked->save();
            });
        } catch (UniqueConstraintViolationException) {
            $field = $details['phone'] !== null ? 'phone' : 'name';

            throw ValidationException::withMessages([$field => 'Pelanggan dengan data ini sudah terdaftar. Periksa juga daftar arsip.']);
        }
    }

    /** Archives a customer and hides it from autocomplete. */
    public function archive(Customer $customer): void
    {
        DB::transaction(fn () => Customer::query()->lockForUpdate()->findOrFail($customer->id)->delete());
    }

    /** Restores an archived customer to the directory. */
    public function restore(Customer $customer): void
    {
        DB::transaction(fn () => Customer::onlyTrashed()->lockForUpdate()->findOrFail($customer->id)->restore());
    }

    /** Permanently removes only an archived directory record. */
    public function purge(Customer $customer): void
    {
        DB::transaction(function () use ($customer): void {
            $locked = Customer::onlyTrashed()->lockForUpdate()->findOrFail($customer->id);
            activity('customers')->performedOn($locked)->log('Pelanggan dihapus permanen');
            $locked->forceDelete();
        });
    }

    /**
     * Matches literal name or address fragments and normalized phone fragments.
     *
     * @param  Builder<Customer>  $query
     * @return Builder<Customer>
     */
    private function search(Builder $query, string $search, bool $includeAddress = false): Builder
    {
        $pattern = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($search)).'%';
        $phone = WhatsappNumber::normalize($search);

        return $query->where(function (Builder $query) use ($pattern, $phone, $includeAddress): void {
            $query->whereRaw("LOWER(name) LIKE ? ESCAPE '!'", [$pattern]);

            if (ctype_digit($phone)) {
                $query->orWhere('phone', 'like', '%'.$phone.'%');
            }

            if ($includeAddress) {
                $query->orWhereRaw("LOWER(address) LIKE ? ESCAPE '!'", [$pattern]);
            }
        });
    }
}
