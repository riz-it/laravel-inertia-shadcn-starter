<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

final class AuthController extends Controller
{
    /** Renders the temporary static-credentials login screen. */
    public function create(): Response
    {
        return Inertia::render('auth/login');
    }

    /** Validates static credentials and logs in the real initial administrator model. */
    public function store(LoginRequest $request): RedirectResponse
    {
        $user = $request->authenticatedUser();
        Auth::login($user);
        $request->session()->regenerate();

        activity('auth')
            ->causedBy($user)
            ->withProperties(['ip' => $request->ip()])
            ->log('User logged in');

        return to_route('office.dashboard');
    }

    /**
     * Ends the current session and regenerates its CSRF token.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user !== null) {
            activity('auth')
                ->causedBy($user)
                ->withProperties(['ip' => $request->ip()])
                ->log('User logged out');
        }

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return to_route('login');
    }
}
