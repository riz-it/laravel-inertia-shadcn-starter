<?php

namespace App\Policies;

use App\Models\Expense;
use App\Models\User;

final class ExpensePolicy
{
    /** Allows authorized users to update an active expense. */
    public function update(User $user, Expense $expense): bool
    {
        return ! $expense->trashed() && $user->can('expenses.update');
    }

    /** Allows authorized users to archive an active expense. */
    public function delete(User $user, Expense $expense): bool
    {
        return ! $expense->trashed() && $user->can('expenses.delete');
    }

    /** Allows authorized users to restore an archived expense. */
    public function restore(User $user, Expense $expense): bool
    {
        return $expense->trashed() && $user->can('expenses.restore');
    }

    /** Limits permanent removal to archived expenses and privileged users. */
    public function forceDelete(User $user, Expense $expense): bool
    {
        return $expense->trashed() && $user->can('expenses.force-delete');
    }
}
