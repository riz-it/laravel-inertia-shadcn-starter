<?php

namespace App\Policies;

use App\Models\User;

final class PermissionPolicy
{
    /**
     * Determines whether the user may list permissions.
     */
    public function viewAny(User $user): bool
    {
        return $user->can('permissions.view');
    }
}
