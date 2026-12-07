<?php

namespace App\Http\Requests\Auth;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\ValidationException;

final class LoginRequest extends FormRequest
{
    /**
     * Allows the login endpoint to validate credentials before attempting authentication.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Defines the username and password fields required for database login.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ];
    }

    /**
     * Returns the validated credential pair with safe string fallbacks.
     *
     * @return array{username: string, password: string}
     */
    public function credentials(): array
    {
        $validated = $this->validated();

        return [
            'username' => $this->stringValue($validated, 'username'),
            'password' => $this->stringValue($validated, 'password'),
        ];
    }

    /** Resolves the configured initial administrator after validating static credentials. */
    public function authenticatedUser(): User
    {
        $credentials = $this->credentials();
        $configuredUsername = config('initial_admin.username');
        $configuredPassword = config('initial_admin.password');
        $username = is_string($configuredUsername) ? $configuredUsername : '';
        $password = is_string($configuredPassword) ? $configuredPassword : '';

        if (! hash_equals($username, $credentials['username'])
            || ! hash_equals($password, $credentials['password'])) {
            $this->failAuthentication();
        }

        $user = User::query()
            ->where('username', $username)
            ->where('is_active', true)
            ->first();

        if (! $user instanceof User) {
            $this->failAuthentication();
        }

        return $user;
    }

    /**
     * Extracts a string field from Laravel's validated input array.
     *
     * @param  array<string, mixed>  $validated
     */
    private function stringValue(array $validated, string $key): string
    {
        $value = $validated[$key] ?? null;

        return is_string($value) ? $value : '';
    }

    /** Stops authentication without exposing whether credentials or account state failed. */
    private function failAuthentication(): never
    {
        throw ValidationException::withMessages([
            'username' => 'Kredensial tidak valid atau akun tidak aktif.',
        ]);
    }
}
