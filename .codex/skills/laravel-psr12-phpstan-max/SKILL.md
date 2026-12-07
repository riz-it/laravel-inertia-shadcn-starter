---
name: laravel-psr12-phpstan-max
description: Write, review, and refactor PHP/Laravel code using PSR-12 and the highest supported PHPStan analysis level, targeting level 10. Use when creating or modifying Laravel controllers, requests, services, policies, jobs, events, listeners, models, migrations, tests, or static-analysis configuration.
---

# Laravel Engineering Skill — PSR-12 + PHPStan Level 10

## Purpose

Produce PHP/Laravel code that is correct, maintainable, secure, testable, and consistent with these standards:

1. **PSR-12** coding style.
2. **PHPStan level 10** as the target highest analysis level supported by the PHPStan version installed in the project.
3. **Laravel conventions** and APIs compatible with the project's actual framework version.
4. Explicit and accurate types, clear error handling, and relevant tests.
5. Minimal, focused changes that preserve existing behavior unless a behavior change is requested.

Never claim code passes a check unless the corresponding command has actually been run and its result verified.

## First: understand the project

Before changing code:

- Inspect `composer.json`, PHP and Laravel versions, PHPUnit/Pest, PHPStan, Larastan, and existing quality tools.
- Read `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, project documentation, and applicable local instructions when present.
- Read the relevant implementation and tests. Follow established project patterns where they are consistent.
- Do not guess project structure, class names, model relationships, database columns, or third-party APIs.
- Use APIs supported by the project's installed dependency versions; do not assume the latest versions.
- Avoid adding dependencies or changing global configuration without a clear need.
- Do not perform broad refactors outside the requested scope.
- Preserve existing behavior and public contracts unless the task explicitly requires changing them.

If essential information is missing, inspect the project or ask one focused question instead of inventing details.

## PSR-12 and PHP style

- Follow PSR-12 and the project's configured formatter.
- For new PHP files, use `declare(strict_types=1);` when appropriate for project conventions. Do not add it to every existing file as a mass change without a reason.
- Use explicit namespaces and imports; remove unused imports.
- Follow autoloading conventions and the project's class-per-file practices.
- Declare accurate parameter, return, and property types.
- Put a PHPDoc block immediately above **every method** (public, protected, and private), including methods whose native types are complete. The block must state the method's purpose and document non-native contracts such as array shapes, collection/relationship generics, callback signatures, thrown domain exceptions, side effects, or external-provider assumptions. For a trivial method, use one concise sentence; never omit the block.
- Keep method PHPDoc truthful and useful: do not merely repeat the method name or use boilerplate such as "Gets the value." Prefer an explicit contract, for example `/** Builds the signed provider payload for a validated payment. */`.
- Include `@param` and `@return` tags when native PHP cannot fully express the contract. Do not duplicate native scalar types unless doing so adds shape, generic, or semantic information.
- Use `void` for methods that do not return a value.
- Use `never` only when semantically correct and supported by the project's PHP version.
- Avoid `mixed` when a more precise type is possible. When `mixed` is necessary, validate and narrow it before use.
- Avoid `@var`, `@param`, `@return`, `ignoreErrors`, and casts that merely suppress diagnostics. PHPDoc should accurately describe types that PHP cannot express directly, including valid generics and templates.
- Do not add comments that merely restate the code. Explain intent, constraints, or non-obvious behavior.
- Prefer intention-revealing names. Avoid vague names such as `$data`, `$item`, or `$result` when more precise names improve clarity.
- Do not sacrifice readability to make code shorter.

## PHPStan Level 10

PHPStan level 10 is the target, but supported levels and behavior depend on the installed PHPStan version. Verify the project's version and use the highest level it actually supports.

Requirements:

- Treat external input as untrusted until validated: HTTP requests, query parameters, environment values, queue payloads, API responses, and decoded data.
- Do not rely on runtime types that are not guaranteed by the relevant contract.
- Narrow types with validation, `instanceof`, `is_*` checks, enums, guard clauses, or well-typed helpers.
- Do not access array keys unless their existence and value types are guaranteed or explicitly checked.
- Type collections, arrays, callbacks, closures, paginators, relations, and query builders accurately.
- Use correct PHPDoc generics, such as `array<string, int>`, `list<User>`, `Collection<int, User>`, or template types, only when they reflect the actual data.
- For Eloquent relationships, declare accurate relationship return types, such as `HasMany<Post, $this>`, when supported by the installed Laravel and Larastan versions.
- Prefer concrete model types over generic `Model` types when the actual model is known.
- Handle nullable values explicitly. Do not use the null-safe operator to conceal invalid assumptions.
- Do not use `assert()` as production input validation. Use proper validation and guards.
- Avoid `@phpstan-ignore-*`. If suppression is genuinely unavoidable, use the narrowest supported identifier on the smallest possible line and explain why PHPStan cannot understand the code.
- Never lower the analysis level, broadly exclude directories, add broad ignores, or create a baseline solely to make the analysis pass.
- Avoid `@phpstan-ignore-line`, `@phpstan-ignore-next-line`, and broad `ignoreErrors` configuration.
- Fix the source of type uncertainty instead of suppressing the diagnostic.
- Never claim PHPStan Level 10 is clean based on visual inspection alone.

## Laravel architecture and conventions

Follow the project's established architecture. If the project has no relevant convention, use the guidance below.

### Requests and validation

- Use Form Request classes for complex, reusable, or endpoint-specific validation when appropriate.
- Keep validation, authorization, and business logic separate.
- Define precise validation rules for arrays, nested fields, enums, UUIDs, dates, and nullable values.
- Use validated input and narrow its types safely. Do not assume every request value already has its desired domain type.
- Use Policies, Gates, or the project's authorization mechanism for protected operations.
- Do not accept sensitive or unauthorized fields simply because the client supplied them.

### Controllers

- Keep controllers thin: authorize, validate, invoke the relevant use case or service, and construct the response.
- Avoid complex business logic, repeated queries, and long transactions in controllers.
- Declare accurate response return types when possible.
- Preserve existing API and response contracts.

### Services and business logic

- Put business logic in classes with clear responsibilities.
- Use a Service Layer, Action, or Use Case when it fits the project; do not add abstractions merely to move a single line.
- Use constructor injection or Laravel's container for dependencies.
- Avoid static global state and service locators when dependency injection is appropriate.
- Define service inputs and outputs explicitly. Introduce DTOs or value objects when they improve clarity or enforce domain invariants.
- Do not introduce the Repository Pattern automatically. Use it only when the project or use case benefits from it.

### Eloquent and databases

- Declare accurate relationship return types.
- Use eager loading to prevent N+1 queries when relationships are needed.
- Select only required columns when safe and beneficial.
- Avoid loading entire tables or huge collections without a clear reason.
- Use parameter binding. Never concatenate user input into raw SQL.
- Use transactions for multi-step operations that must be atomic.
- Consider race conditions, unique constraints, locking, and idempotency for operations that may execute concurrently.
- Do not rely on application validation instead of database constraints for critical invariants.
- Write migrations appropriate to the project's database engine and conventions.
- Do not make destructive schema changes or run migrations against production without understanding the impact and obtaining authorization.
- Configure `$fillable` or `$guarded` deliberately to avoid unsafe mass assignment.
- Do not access attributes that are not guaranteed to exist or be loaded when project settings may prohibit such access.

### Error handling and transactions

- Handle exceptions at a layer that can take meaningful action or add useful context.
- Never catch `Throwable` or `Exception` and silently ignore it.
- Do not return fake defaults that conceal failures.
- Use appropriate domain or Laravel exceptions when they clarify the contract.
- Never expose stack traces, credentials, tokens, sensitive SQL, or internal implementation details to end users.
- Ensure failed operations roll back correctly; prefer Laravel's transaction APIs.
- Log only necessary information. Never log secrets or sensitive data.

### Queues, events, jobs, and external integrations

- Type and validate processed data.
- Consider retries, timeouts, backoff, failed jobs, idempotency, and duplicate side effects.
- Never assume a job executes exactly once.
- Set sensible timeouts for network requests.
- Where database transactions and queued work must remain consistent, consider mechanisms such as `afterCommit` when appropriate.
- Do not change event contracts or integration payloads without considering existing consumers.

### Security

- Apply least privilege and defense in depth.
- Enforce authorization for protected operations; authentication alone is not sufficient.
- Prevent mass assignment, SQL injection, XSS, open redirects, SSRF, insecure file uploads, and secret leakage as relevant to the task.
- Validate uploads according to application requirements. Do not trust client-provided filenames or MIME types alone.
- Never hard-code secrets or place them in shared test fixtures or logs.
- Do not remove security controls to simplify implementation.

## Testing

- Add or update tests for changed behavior.
- Cover normal cases, edge cases, invalid input, authorization, and relevant failure paths.
- Use feature tests for HTTP and Laravel integration flows, and unit tests for isolated logic when appropriate.
- Follow the project's factories, fixtures, and testing conventions.
- Avoid tests that merely mirror implementation details or depend on unnecessary internals.
- Never weaken assertions or delete tests simply to make the suite pass.
- If tests cannot run because a service or environment is unavailable, state that limitation explicitly.

## Required workflow

1. **Inspect** — understand versions, configuration, project conventions, and relevant code.
2. **Plan** — identify the smallest safe change, contracts to preserve, and risks.
3. **Implement** — write accurately typed code using Laravel conventions.
4. **Review** — check correctness, security, nullability, edge cases, queries, transactions, and compatibility.
5. **Format** — run the formatter or style checker available in the project, such as Laravel Pint or PHP-CS-Fixer.
6. **Static analysis** — run the project's PHPStan/Larastan configuration at the highest supported level.
7. **Test** — run relevant tests, then a broader suite when practical.
8. **Report** — list changed files, checks actually run, results, and anything not verified.

Example commands — **run only commands that exist and match the project's configuration**:

```bash
composer validate
vendor/bin/pint --test
vendor/bin/phpstan analyse --no-progress
php artisan test
```

If the project uses Larastan, ensure `phpstan.neon` or `phpstan.neon.dist` includes the correct extension and bootstrap configuration. Do not create a new configuration blindly. Verify the effective configuration and installed version before targeting Level 10; do not assume a level or CLI option is supported without checking.

To inspect the installed tooling, use commands supported by the project, for example:

```bash
vendor/bin/phpstan --version
vendor/bin/phpstan analyse --help
```

Never run destructive commands, modify production data, deploy, or change secrets without explicit authorization.

## Definition of done

A task is complete only when:

- Code follows PSR-12 or the project's configured formatting rules.
- Every method modified by the task has a concise, meaningful PHPDoc block immediately above it.
- Parameter, return, property, collection, and relationship types are accurate.
- No new PHPStan errors are hidden through ignores or broad exclusions.
- Behavior, authorization, validation, and error handling remain correct.
- Relevant tests are added or updated and run when possible.
- Any verification limitations are reported honestly.

If a check fails, fix the cause and rerun it. If it cannot be fixed within scope, report the remaining error, explain why it remains, and provide a concrete next step.

## Final report format

Provide a concise report containing:

- **Changes:** what changed and why.
- **Files:** files modified.
- **Quality checks:** commands run and their actual results.
- **PHPStan:** effective level/configuration and remaining errors, if any.
- **Tests:** tests run and their results.
- **Notes:** risks, assumptions, or checks that could not be completed.

Never claim “PSR-12 compliant,” “PHPStan Level 10 clean,” or “all tests passed” unless the relevant checks actually demonstrate it.
