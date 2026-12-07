<?php

namespace App\Services;

use App\Models\User;

final class UserProfileService
{
    /**
     * Builds the account profile payload consumed by the office settings page.
     *
     * @return array{account: array{name: string, username: string, email: string, roles: list<string>}}
     */
    public function profileFor(User $user): array
    {
        return [
            'account' => [
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'roles' => $this->roleNames($user),
            ],
        ];
    }

    /**
     * Narrows role-name collection values before exposing them to the typed Inertia payload.
     *
     * @return list<string>
     */
    private function roleNames(User $user): array
    {
        $roleNames = [];

        foreach ($user->getRoleNames() as $roleName) {
            if (is_string($roleName)) {
                $roleNames[] = $roleName;
            }
        }

        return $roleNames;
    }
}
