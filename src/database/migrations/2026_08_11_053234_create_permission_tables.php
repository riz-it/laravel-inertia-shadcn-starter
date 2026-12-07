<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Creates the Spatie permission and role persistence tables.
     */
    public function up(): void
    {
        $teams = $this->teamsEnabled();
        $tableNames = $this->tableNames();
        $columnNames = $this->columnNames();
        $pivotRole = $columnNames['role_pivot_key'];
        $pivotPermission = $columnNames['permission_pivot_key'];
        $testing = $this->testingEnabled();

        throw_if($teams && $columnNames['team_foreign_key'] === '', 'Error: team_foreign_key on config/permission.php not loaded. Run [php artisan config:clear] and try again.');

        /**
         * See `docs/prerequisites.md` for suggested lengths on 'name' and 'guard_name' if "1071 Specified key was too long" errors are encountered.
         */
        Schema::create($tableNames['permissions'], static function (Blueprint $table) {
            $table->id(); // permission id
            $table->string('name');
            $table->string('guard_name');
            $table->timestamps();

            $table->unique(['name', 'guard_name']);
        });

        /**
         * See `docs/prerequisites.md` for suggested lengths on 'name' and 'guard_name' if "1071 Specified key was too long" errors are encountered.
         */
        Schema::create($tableNames['roles'], static function (Blueprint $table) use ($teams, $columnNames, $testing) {
            $table->id(); // role id
            if ($teams || $testing) { // permission.testing is a fix for sqlite testing
                $table->unsignedBigInteger($columnNames['team_foreign_key'])->nullable();
                $table->index($columnNames['team_foreign_key'], 'roles_team_foreign_key_index');
            }
            $table->string('name');
            $table->string('guard_name');
            $table->timestamps();
            if ($teams || $testing) {
                $table->unique([$columnNames['team_foreign_key'], 'name', 'guard_name']);
            } else {
                $table->unique(['name', 'guard_name']);
            }
        });

        Schema::create($tableNames['model_has_permissions'], static function (Blueprint $table) use ($tableNames, $columnNames, $pivotPermission, $teams) {
            $table->unsignedBigInteger($pivotPermission);

            $table->string('model_type');
            $table->unsignedBigInteger($columnNames['model_morph_key']);
            $table->index([$columnNames['model_morph_key'], 'model_type'], 'model_has_permissions_model_id_model_type_index');

            $table->foreign($pivotPermission)
                ->references('id') // permission id
                ->on($tableNames['permissions'])
                ->cascadeOnDelete();
            if ($teams) {
                $table->unsignedBigInteger($columnNames['team_foreign_key']);
                $table->index($columnNames['team_foreign_key'], 'model_has_permissions_team_foreign_key_index');

                $table->primary([$columnNames['team_foreign_key'], $pivotPermission, $columnNames['model_morph_key'], 'model_type'],
                    'model_has_permissions_permission_model_type_primary');
            } else {
                $table->primary([$pivotPermission, $columnNames['model_morph_key'], 'model_type'],
                    'model_has_permissions_permission_model_type_primary');
            }
        });

        Schema::create($tableNames['model_has_roles'], static function (Blueprint $table) use ($tableNames, $columnNames, $pivotRole, $teams) {
            $table->unsignedBigInteger($pivotRole);

            $table->string('model_type');
            $table->unsignedBigInteger($columnNames['model_morph_key']);
            $table->index([$columnNames['model_morph_key'], 'model_type'], 'model_has_roles_model_id_model_type_index');

            $table->foreign($pivotRole)
                ->references('id') // role id
                ->on($tableNames['roles'])
                ->cascadeOnDelete();
            if ($teams) {
                $table->unsignedBigInteger($columnNames['team_foreign_key']);
                $table->index($columnNames['team_foreign_key'], 'model_has_roles_team_foreign_key_index');

                $table->primary([$columnNames['team_foreign_key'], $pivotRole, $columnNames['model_morph_key'], 'model_type'],
                    'model_has_roles_role_model_type_primary');
            } else {
                $table->primary([$pivotRole, $columnNames['model_morph_key'], 'model_type'],
                    'model_has_roles_role_model_type_primary');
            }
        });

        Schema::create($tableNames['role_has_permissions'], static function (Blueprint $table) use ($tableNames, $pivotRole, $pivotPermission) {
            $table->unsignedBigInteger($pivotPermission);
            $table->unsignedBigInteger($pivotRole);

            $table->foreign($pivotPermission)
                ->references('id') // permission id
                ->on($tableNames['permissions'])
                ->cascadeOnDelete();

            $table->foreign($pivotRole)
                ->references('id') // role id
                ->on($tableNames['roles'])
                ->cascadeOnDelete();

            $table->primary([$pivotPermission, $pivotRole], 'role_has_permissions_permission_id_role_id_primary');
        });

        app('cache')
            ->store($this->cacheStore())
            ->forget($this->cacheKey());
    }

    /**
     * Drops the Spatie permission and role persistence tables.
     */
    public function down(): void
    {
        $tableNames = $this->tableNames();

        Schema::dropIfExists($tableNames['role_has_permissions']);
        Schema::dropIfExists($tableNames['model_has_roles']);
        Schema::dropIfExists($tableNames['model_has_permissions']);
        Schema::dropIfExists($tableNames['roles']);
        Schema::dropIfExists($tableNames['permissions']);
    }

    /**
     * Returns the table names required by the installed Spatie permission schema.
     *
     * @return array{permissions: string, roles: string, model_has_permissions: string, model_has_roles: string, role_has_permissions: string}
     */
    private function tableNames(): array
    {
        $configured = config('permission.table_names');
        $defaults = [
            'permissions' => 'permissions',
            'roles' => 'roles',
            'model_has_permissions' => 'model_has_permissions',
            'model_has_roles' => 'model_has_roles',
            'role_has_permissions' => 'role_has_permissions',
        ];

        if (! is_array($configured)) {
            return $defaults;
        }

        foreach ($defaults as $key => $default) {
            if (isset($configured[$key]) && is_string($configured[$key]) && $configured[$key] !== '') {
                $defaults[$key] = $configured[$key];
            }
        }

        return $defaults;
    }

    /**
     * Returns the column names required by the installed Spatie permission schema.
     *
     * @return array{role_pivot_key: string, permission_pivot_key: string, model_morph_key: string, team_foreign_key: string}
     */
    private function columnNames(): array
    {
        $configured = config('permission.column_names');
        $defaults = [
            'role_pivot_key' => 'role_id',
            'permission_pivot_key' => 'permission_id',
            'model_morph_key' => 'model_id',
            'team_foreign_key' => 'team_id',
        ];

        if (! is_array($configured)) {
            return $defaults;
        }

        foreach ($defaults as $key => $default) {
            if (isset($configured[$key]) && is_string($configured[$key])) {
                $defaults[$key] = $configured[$key];
            }
        }

        return $defaults;
    }

    /** Determines whether permission teams are enabled. */
    private function teamsEnabled(): bool
    {
        return config('permission.teams') === true;
    }

    /** Determines whether the SQLite-oriented permission schema is enabled for tests. */
    private function testingEnabled(): bool
    {
        return config('permission.testing') === true;
    }

    /** Returns the optional configured cache store for permission invalidation. */
    private function cacheStore(): ?string
    {
        $store = config('permission.cache.store');

        return is_string($store) && $store !== '' && $store !== 'default' ? $store : null;
    }

    /** Returns the configured cache key used by the permission registrar. */
    private function cacheKey(): string
    {
        $key = config('permission.cache.key');

        return is_string($key) && $key !== '' ? $key : 'spatie.permission.cache';
    }
};
