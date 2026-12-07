---
name: laravel-app-areas
description: Apply the project's separation between the internal backoffice area (Office) and the public-facing area (Site/landing page). Use whenever creating or modifying routes, controllers, Form Requests, Policies, Inertia pages, or layouts, to decide which area a feature belongs to and keep the two properly separated.
---

# App Areas: Office vs Site

This application has two sides:

1. **Office**: internal backoffice/admin area. Authenticated and RBAC-protected.
2. **Site**: public-facing landing/client pages. Public by default, no RBAC unless explicitly required.

Decide the area before creating routes, controllers, pages, or layouts. If unclear, ask.

## Controllers

Group controllers by area and then by module when useful:

```text
app/Http/Controllers/
├── Office/
│   ├── DashboardController.php
│   ├── RoleController.php
│   ├── PermissionController.php
│   └── Settings/
│       ├── ProfileController.php
│       └── SecurityController.php
└── Site/
    └── HomeController.php
```

Namespace must match the folder:

```php
namespace App\Http\Controllers\Office\Settings;

use App\Http\Controllers\Controller;

final class ProfileController extends Controller
{
    // ...
}
```

Do not put new Office/Site controllers loose at `app/Http/Controllers/`.

## Routes

Keep routing standard Laravel-first. Put normal web routes in `routes/web.php` and use grouped routes for areas/modules. Do not create `routes/office.php`, `routes/site.php`, or one route file per area just because a feature belongs to an area.

Create an extra route file only when the route surface is genuinely large enough to justify it, or when Laravel already has a standard route file for that concern such as `api.php`, `console.php`, or `channels.php`.

```php
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Office\DashboardController;
use App\Http\Controllers\Office\RoleController;
use App\Http\Controllers\Office\Settings\ProfileController;
use App\Http\Controllers\Site\HomeController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::middleware('guest')->group(function (): void {
    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('login', [AuthenticatedSessionController::class, 'store']);
});

Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

Route::prefix('office')
    ->name('office.')
    ->middleware(['auth'])
    ->group(function (): void {
        Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

        Route::resource('roles', RoleController::class)->except(['show']);

        Route::prefix('settings')->name('settings.')->group(function (): void {
            Route::get('profile', [ProfileController::class, 'edit'])->name('profile.edit');
            Route::patch('profile', [ProfileController::class, 'update'])->name('profile.update');
        });
    });
```

Route names should reflect the grouping: `office.dashboard`, `office.roles.index`, `office.settings.profile.edit`, `home`, `login`.

## Inertia Pages And Layouts

Place pages by area using the project's actual casing/path convention:

```text
resources/js/pages/
├── auth/login.tsx
├── office/
│   ├── dashboard.tsx
│   ├── roles/
│   └── settings/
│       ├── profile.tsx
│       └── appearance.tsx
└── site/home.tsx
```

Use separate layouts for Office and Site. Office settings may use an Office layout plus a settings sub-layout.

## Shared Layers

The Office/Site split applies to entry points and presentation: routes, controllers, pages, and layouts. Do not duplicate services, policies, models, or Form Requests per area unless the business rules genuinely differ.

## Do Not

- Do not create area route files by default.
- Do not leave Office routes outside the Office route group.
- Do not leave Office routes unprotected by `auth` and required `permission:`/policy checks.
- Do not put new Office/Site controllers at the controller root.
- Do not reuse Office layout for public Site pages or Site layout for Office pages.
