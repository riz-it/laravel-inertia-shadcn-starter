<?php

namespace App\Providers;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use App\Policies\PermissionPolicy;
use App\Policies\RolePolicy;
use App\Policies\UserPolicy;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Laravel\Fortify\Fortify;

class AppServiceProvider extends ServiceProvider
{
    /** Registers application-level bindings. */
    public function register(): void {}

    /** Configures authorization, model policies, defaults, and rate limiters. */
    public function boot(): void
    {
        Fortify::ignoreRoutes();
        $this->configureDefaults();

        Gate::before(fn (mixed $user): ?bool => $user instanceof User && $user->hasRole('super-admin') ? true : null);
        Gate::policy(Role::class, RolePolicy::class);
        Gate::policy(Permission::class, PermissionPolicy::class);
        Gate::policy(User::class, UserPolicy::class);
    }

    /** Sets date, external URL scheme, database safety, and password policy defaults. */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        $applicationUrl = config('app.url');

        if (is_string($applicationUrl) && str_starts_with($applicationUrl, 'https://')) {
            URL::forceScheme('https');
        }

        DB::prohibitDestructiveCommands(app()->isProduction());
        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)->mixedCase()->letters()->numbers()->symbols()->uncompromised()
            : null);
    }
}
