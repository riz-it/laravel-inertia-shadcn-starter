<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

final class SuperAdminSeeder extends Seeder
{
    use WithoutModelEvents;

    /** Creates the initial database administrator and synchronizes its super-admin role. */
    public function run(): void
    {
        $configuredUsername = config('initial_admin.username');
        $username = is_string($configuredUsername) && $configuredUsername !== '' ? $configuredUsername : 'admin';
        $configuredName = config('initial_admin.name');
        $configuredEmail = config('initial_admin.email');
        $configuredPassword = config('initial_admin.password');
        $user = User::query()->updateOrCreate(
            ['username' => $username],
            [
                'name' => is_string($configuredName) && $configuredName !== '' ? $configuredName : 'Administrator',
                'email' => is_string($configuredEmail) && $configuredEmail !== '' ? $configuredEmail : 'admin@example.com',
                'password' => is_string($configuredPassword) ? $configuredPassword : 'change-me',
                'is_active' => true,
            ],
        );

        $role = Role::firstOrCreate([
            'name' => 'super-admin',
            'guard_name' => 'web',
        ]);

        $role->syncPermissions(Permission::all());
        $user->syncRoles([$role]);
    }
}
