---
name: laravel-architecture
description: Apply the project's Laravel architecture when creating or modifying backend features. Use when deciding where controllers, services, models, policies, requests, and business logic belong.
---

# Laravel Architecture

Use a pragmatic, lightweight layering approach. Do NOT apply strict Clean Architecture (no mandatory repository/DTO/use-case layers).

## Request Flow

```
HTTP
â†’ Form Request
â†’ Controller
â†’ Service
â†’ Model
â†’ Database
```

Authorization:

```
Controller
â†’ Policy
â†’ Spatie Permission (RBAC)
```

## Responsibilities

### Controller
Responsible for: receiving validated input, calling authorization, calling service methods, returning Inertia responses or redirects. Controllers must remain thin. No business rules.

### Form Request
Responsible for: validation, and authorization directly tied to the request.

### Service
Responsible for: business operations, coordinating multiple models, transactions. Services must not handle HTTP responses.

### Model
Responsible for: persistence, relationships, casts, scopes. Do not turn models into business-logic containers.

### Policy
Responsible for: resource-level authorization (ownership, per-record checks). Combine with Spatie Permission for role/permission checks.

## Abstraction Rules

Do not create an interface, repository, DTO, or action class automatically.
Create abstractions only when they solve a real, current problem.
Prefer simple code over unnecessary architecture.

## Transactions

Use `DB::transaction()` when one business operation modifies multiple related records. Keep transaction boundaries inside services.

## Before Creating a New Pattern

- Inspect existing implementation.
- Follow existing conventions.
- Avoid introducing a second competing pattern.
- Refactor only when necessary.

## App Areas

Controllers and Inertia pages are additionally split by area - internal **Office** (backoffice) vs public-facing **Site** - not just by resource. Routes should still follow standard Laravel grouping in `routes/web.php` unless the route volume genuinely justifies another route file. Decide the area before placing any new controller/route/page. See `laravel-app-areas`.

## Existing / Legacy Tables

Not every table belongs to this project. If the database is shared/connected with another, already-existing application, some tables pre-date this project and must not have their structure altered by default. See `laravel-existing-db-tables` before writing any migration.

