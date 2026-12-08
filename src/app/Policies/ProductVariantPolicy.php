<?php

namespace App\Policies;

use App\Models\ProductVariant;
use App\Models\User;

final class ProductVariantPolicy
{
    /** Allows authorized users to update an active SKU. */
    public function update(User $user, ProductVariant $variant): bool
    {
        return ! $variant->trashed() && $user->can('inventory.update');
    }

    /** Allows authorized users to archive an active SKU. */
    public function delete(User $user, ProductVariant $variant): bool
    {
        return ! $variant->trashed() && $user->can('inventory.delete');
    }

    /** Allows authorized users to restore an archived SKU. */
    public function restore(User $user, ProductVariant $variant): bool
    {
        return $variant->trashed() && $user->can('inventory.restore');
    }

    /** Limits permanent removal to archived SKUs and privileged users. */
    public function forceDelete(User $user, ProductVariant $variant): bool
    {
        return $variant->trashed() && $user->can('inventory.force-delete');
    }
}
