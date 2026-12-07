---
name: laravel-auth-static
description: Apply the project's simplified authentication approach — login only with temporary hardcoded/static credentials, no registration, no password reset. Use when touching login, logout, auth middleware, or any auth-related route/controller.
---

# Static/Hardcoded Login (Temporary)

This project intentionally uses a **simplified, temporary** authentication approach. This is a deliberate project decision, not a shortcut to "fix".

## Scope — What Exists

- Login page (single form: username/email + password).
- Logout.
- `auth` middleware protecting the app.

## Scope — What Must NOT Exist

- Registration page / route / controller.
- "Forgot password" / password reset flow.
- Email verification flow.
- Social login.

If any of the above exists from a Laravel starter kit (Breeze/Jetstream/Fortify scaffolding), remove or disable those routes, controllers, and pages. Do not silently leave dead registration code reachable — it must not be routable.

## Static Credentials (Temporary Behavior)

For now, login validates against a **hardcoded** credential pair rather than querying arbitrary self-registered users. Implement this as an isolated, clearly-labeled piece so it is trivial to rip out later when real user management is introduced.

Example approach:

```php
// config/static_auth.php
return [
    'username' => env('STATIC_AUTH_USERNAME', 'admin'),
    'password' => env('STATIC_AUTH_PASSWORD', 'change-me'),
];
```

```php
final class LoginRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ];
    }
}
```

```php
final class AuthController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function store(LoginRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $isValid = hash_equals(config('static_auth.username'), $data['username'])
            && hash_equals(config('static_auth.password'), $data['password']);

        if (! $isValid) {
            throw ValidationException::withMessages([
                'username' => 'Invalid credentials.',
            ]);
        }

        // Log in against the actual admin User record that already carries roles/permissions,
        // so the rest of the app (RBAC, policies) keeps working normally.
        $user = User::where('username', $data['username'])->firstOrFail();
        Auth::login($user);

        $request->session()->regenerate();

        return to_route('dashboard');
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return to_route('login');
    }
}
```

Important: even though the credential check itself is hardcoded/static, still log the user in via a **real `User` Eloquent model instance** that has roles/permissions assigned through Spatie. Do not fake `Auth::user()` — RBAC (`laravel-rbac-feature`, `laravel-authorization`) depends on a genuine authenticated `User` model with roles attached. The seeder for this admin user should live in `database/seeders/UserSeeder.php` and assign it the `super-admin` role.

## Routes

```php
Route::get('/login', [AuthController::class, 'create'])->name('login')->middleware('guest');
Route::post('/login', [AuthController::class, 'store'])->middleware('guest');
Route::post('/logout', [AuthController::class, 'destroy'])->middleware('auth')->name('logout');
```

Do not register `/register`, `/forgot-password`, `/reset-password`, `/verify-email` routes.

## Frontend

Single page: `resources/js/Pages/Auth/Login.tsx` — username + password fields, shadcn `Form`/`Input`/`Button`. No "Register" link, no "Forgot password?" link.

## Migration Note (for future)

Because this is explicitly temporary, when asked to "implement real authentication" later, replace only the credential-check inside `AuthController::store()` (e.g. `Hash::check` against the `users` table) — the rest of the flow (login page, session handling, RBAC via the `User` model) should already be compatible and should not need to change.

## Tests

```php
public function test_login_with_correct_static_credentials_succeeds(): void
{
    $this->post(route('login'), [
        'username' => config('static_auth.username'),
        'password' => config('static_auth.password'),
    ])->assertRedirect(route('dashboard'));

    $this->assertAuthenticated();
}

public function test_login_with_wrong_credentials_fails(): void
{
    $this->post(route('login'), [
        'username' => 'wrong',
        'password' => 'wrong',
    ])->assertSessionHasErrors('username');

    $this->assertGuest();
}

public function test_register_route_does_not_exist(): void
{
    $this->get('/register')->assertNotFound();
}
```

## Do Not

- Do not add registration "just in case".
- Do not add password reset "for completeness".
- Do not bypass RBAC by hardcoding `Auth::user()` as a plain object — always log in through a real `User` model.
