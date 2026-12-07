---
name: laravel-validation
description: Apply Laravel Form Request validation conventions. Use when creating or modifying HTTP validation, authorization in requests, validation rules, or validated input handling.
---

# Form Request Validation

Use Form Requests for all HTTP input validation. Never validate inline in controllers.

## Rules

Controllers should not contain `$request->validate(...)`.

```php
public function store(StoreRoleRequest $request)
{
    $data = $request->validated();
}
```

## Naming

`StoreRoleRequest`, `UpdateRoleRequest`, `StorePermissionRequest`, `AssignPermissionRequest`, `LoginRequest`.

## Authorization Inside Requests

Use `authorize()` only for authorization directly tied to the request. For resource authorization, prefer Policy in the controller instead:

```php
public function authorize(): bool
{
    return true; // defer to Policy in controller when resource-specific
}
```

## Validation Rules

```php
public function rules(): array
{
    return [
        'name' => ['required', 'string', 'max:255', 'unique:roles,name'],
        'permissions' => ['array'],
        'permissions.*' => ['exists:permissions,id'],
    ];
}
```

## Service Input

Pass only validated data into services:

```php
$this->roleService->create($request->validated());
```

Never pass the entire `Request` object into a service.

## Validation Messages

Add custom messages only when they improve user experience. Do not duplicate Laravel's default messages unnecessarily.
