---
name: laravel-service-layer
description: Use the project's service layer for Laravel business operations. Use when implementing create, update, delete, workflows, transactions, or business rules.
---

# Service Layer

Services contain application and business operations.

## When to Create a Service

Create or use a service when:
- an operation contains business rules
- multiple models are involved
- a database transaction is required
- the operation is reused
- the operation represents a meaningful business action

For trivial CRUD without business logic, still route through the existing service for the resource if one already exists (keep controllers thin and consistent).

## Naming

Prefer one service per resource: `UserService`, `RoleService`, `PermissionService`, `StudentService`.

Avoid creating `CreateXService`, `UpdateXService`, `DeleteXService` per action unless the project explicitly adopted that pattern.

## Controller Responsibility

Controllers should only: receive the request, authorize, call the service, return the response.

```php
public function update(UpdateStudentRequest $request, Student $student)
{
    $this->authorize('update', $student);

    $this->studentService->update($student, $request->validated());

    return to_route('students.index');
}
```

## Service Example

```php
final class StudentService
{
    public function update(Student $student, array $data): Student
    {
        return DB::transaction(function () use ($student, $data) {
            $student->update($data);

            return $student->refresh();
        });
    }
}
```

## Rules

Services must not:
- return Inertia responses
- return RedirectResponse
- access HTTP Request objects directly (pass validated arrays instead)
- contain authorization decisions
- contain UI logic

Prefer: `$service->create($request->validated());`
Avoid: `$service->create($request);`

## Avoid Service Explosion

Do not create a separate service class per CRUD action for every simple resource. Keep related operations in one cohesive service class unless it grows too large to maintain.
