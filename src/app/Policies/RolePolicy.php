<?php

namespace App\Policies;

use App\Models\Role;
use App\Models\User;

final class RolePolicy
{
    /**
     * Determines whether the user may list roles.
     */
    public function viewAny(User $user): bool
    {
        return $user->can('roles.view');
    }

    /**
     * Determines whether the user may create roles while assigning their permissions.
     */
    public function create(User $user): bool
    {
        return $user->can('roles.create') && $user->can('permissions.assign');
    }

    /**
     * Determines whether the user may update roles while assigning their permissions.
     */
    public function update(User $user, Role $role): bool
    {
        return $user->can('roles.update') && $user->can('permissions.assign');
    }

    /**
     * Determines whether the user may delete a non-system role with no assigned users.
     */
    public function delete(User $user, Role $role): bool
    {
        if (! $user->can('roles.delete')) {
            return false;
        }

        if (in_array($role->name, ['super-admin'], true)) {
            return false;
        }

        if ($role->users()->exists()) {
            return false;
        }

        return true;
    }

    /**
     * Determines whether the user may restore the role.
     */
    public function restore(User $user, Role $role): bool
    {
        return $user->can('roles.restore');
    }

    /**
     * Determines whether the user may permanently delete the role.
     */
    public function forceDelete(User $user, Role $role): bool
    {
        return $user->can('roles.force-delete');
    }
}
