<?php

namespace App\Policies;

use App\Models\User;

final class UserPolicy
{
    /** Determines whether the user may list managed users. */
    public function viewAny(User $user): bool
    {
        return $user->can('users.view');
    }

    /** Determines whether the user may create a managed user. */
    public function create(User $user): bool
    {
        return $user->can('users.create') && $user->can('users.assign-roles');
    }

    /** Determines whether the user may update a managed user. */
    public function update(User $user, User $managedUser): bool
    {
        return $user->can('users.update') && $user->can('users.assign-roles');
    }

    /** Prevents users from deleting their own active account. */
    public function delete(User $user, User $managedUser): bool
    {
        return $user->can('users.delete') && ! $user->is($managedUser);
    }

    /** Determines whether the user may restore a soft-deleted account. */
    public function restore(User $user, User $managedUser): bool
    {
        return $user->can('users.restore');
    }

    /** Prevents users from permanently deleting their own account. */
    public function forceDelete(User $user, User $managedUser): bool
    {
        return $user->can('users.force-delete') && ! $user->is($managedUser);
    }
}
