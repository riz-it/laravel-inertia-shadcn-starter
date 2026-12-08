<?php

namespace App\Policies;

use App\Models\Sale;
use App\Models\User;

final class SalePolicy
{
    /** Allows cashiers to access their own receipt and managers to access the ledger. */
    public function view(User $user, Sale $sale): bool
    {
        return $user->can('sales-reports.view')
            || ($user->can('sales.create') && $user->getKey() === $sale->cashier_id);
    }

    /** Restricts stock-returning cancellations to users with the void permission. */
    public function void(User $user, Sale $sale): bool
    {
        return $user->can('sales.void') && $this->view($user, $sale);
    }
}
