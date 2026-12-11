<?php

namespace App\Policies;

use App\Models\Customer;
use App\Models\User;

final class CustomerPolicy
{
    /** Allows authorized users to update an active customer. */
    public function update(User $user, Customer $customer): bool
    {
        return ! $customer->trashed() && $user->can('customers.update');
    }

    /** Allows authorized users to archive an active customer. */
    public function delete(User $user, Customer $customer): bool
    {
        return ! $customer->trashed() && $user->can('customers.delete');
    }

    /** Allows authorized users to restore an archived customer. */
    public function restore(User $user, Customer $customer): bool
    {
        return $customer->trashed() && $user->can('customers.restore');
    }

    /** Limits permanent removal to archived customers and privileged users. */
    public function forceDelete(User $user, Customer $customer): bool
    {
        return $customer->trashed() && $user->can('customers.force-delete');
    }
}
