<?php

namespace App\Http\Controllers\Office\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Models\User;
use App\Services\UserProfileService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class ProfileController extends Controller
{
    /**
     * Renders the authenticated user's profile settings.
     */
    public function edit(Request $request, UserProfileService $profileService): Response
    {
        $user = $this->authenticatedUser($request);

        return Inertia::render('office/settings/profile', [
            'profile' => $profileService->profileFor($user),
        ]);
    }

    /**
     * Persists validated profile details for the authenticated user.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $this->authenticatedUser($request);
        $user->fill($request->validated());

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        $user->save();

        return to_route('office.settings.profile.edit');
    }

    /**
     * Retrieves the authenticated application user or aborts the request.
     */
    private function authenticatedUser(Request $request): User
    {
        $user = $request->user();

        abort_unless($user instanceof User, 401);

        return $user;
    }
}
