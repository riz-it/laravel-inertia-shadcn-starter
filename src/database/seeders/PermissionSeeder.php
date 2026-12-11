<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;

final class PermissionSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * @var array<string, array<int, string>>
     */
    protected array $permissions = [
        'roles' => ['view', 'create', 'update', 'delete', 'restore', 'force-delete'],
        'users' => ['view', 'create', 'update', 'delete', 'restore', 'force-delete', 'assign-roles'],
        'permissions' => ['view', 'assign'],
        'activity-logs' => ['view'],
        'inventory' => ['view', 'create', 'update', 'delete', 'restore', 'force-delete'],
        'customers' => ['view', 'create', 'update', 'delete', 'restore', 'force-delete'],
        'sales' => ['create', 'void'],
        'sales-reports' => ['view'],
        'expenses' => ['view', 'create', 'update', 'delete', 'restore', 'force-delete'],
        'financial-reports' => ['view'],
        'shop-profile' => ['update'],
        'settings' => ['update-theme'],
    ];

    public function run(): void
    {
        foreach ($this->permissions as $resource => $actions) {
            foreach ($actions as $action) {
                Permission::firstOrCreate(['name' => "{$resource}.{$action}"]);
            }
        }
    }
}
