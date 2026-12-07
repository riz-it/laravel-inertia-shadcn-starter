<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UpdateUserRolesRequest extends FormRequest
{
    /**
     * Restricts role assignment to users with the dedicated permission.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('users.assign-roles') ?? false;
    }

    /**
     * Defines the active role names that may be assigned to the target user.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'roles' => ['required', 'array'],
            'roles.*' => [
                'required',
                'string',
                Rule::exists('roles', 'name')->whereNull('deleted_at'),
            ],
        ];
    }
}
