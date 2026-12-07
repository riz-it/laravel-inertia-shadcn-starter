---
name: laravel-existing-db-tables
description: Apply whenever the project's database contains or connects to tables that already exist from another/existing application (legacy or shared database). Use before creating any migration, before modifying a model tied to a pre-existing table, or when a new feature needs data from a table not created by this project. Never alter the structure of a pre-existing table unless the user explicitly asks for that specific change.
---

# Existing / Legacy Database Tables

This project's database may contain tables that were **not created by this project** — they belong to another, already-existing application, and this project's database may be shared/connected with that other application's database.

**Default rule: pre-existing tables are read/write via Eloquent as-is, but their structure is never touched.**

## How to Recognize a Pre-Existing / Legacy Table

A table is legacy/pre-existing if any of these are true:
- There is no migration file in this repo that created it (it exists in the DB but not in `database/migrations/`).
- The user explicitly says things like "tabel sudah ada", "tabel existing", "connect ke database aplikasi lain", "jangan diubah strukturnya".
- It was clearly provided/dumped from an external system rather than built as part of this project's features.

When unsure whether a table is legacy or newly owned by this project, **check first** (`php artisan migrate:status`, existing migration files, `\d table_name` / `information_schema.columns` via `php artisan tinker` or `db:table`) — do not guess column names or assume standard Laravel conventions (`id`, `created_at`, `updated_at`, `deleted_at`) exist.

## New Tables — Business as Usual

Tables introduced by a new feature in this project (a table this project itself creates via its own migration) follow every normal convention in this skill set as usual: `laravel-architecture`, `laravel-soft-deletes`, `laravel-activity-log`, `laravel-rbac-feature`, etc. Nothing changes for genuinely new tables.

## Local Development Schema Policy

When the project is explicitly running against the local development database and the table is project-owned, update the original create migration when its structure changes and run `php artisan migrate:fresh --seed`. Do not create an incremental migration for this local-only workflow. This exception does not apply to shared or externally-owned legacy tables unless the user explicitly confirms that table change.

## Pre-Existing / Legacy Tables — Hands Off Structure

For any table that already exists (owned by another/existing application):

- **Do NOT create a migration that alters its structure** — no adding, dropping, or renaming columns, no changing column types, no adding/dropping indexes or constraints on that table — unless the user explicitly asks you to modify that specific table in that specific request.
- Do not add `soft_deletes`/`deleted_at` to a legacy table just because `laravel-soft-deletes` is the project default — that default applies to tables this project owns.
- Do not assume a legacy table has `created_at`/`updated_at`; set `public $timestamps = false;` on the Eloquent model if they don't exist, rather than letting Laravel silently fail or assume.
- Set `protected $table = 'actual_table_name';` explicitly and map `$primaryKey` if it isn't the default `id`.
- `LogsActivity` / activity logging can still be added to a model reading a legacy table (it doesn't require schema changes), but do not add columns to support it.
- If a feature genuinely requires a change to a legacy table (e.g. a new column is unavoidable), **stop and ask the user to confirm explicitly** before writing that migration. Treat this as a deliberate, called-out exception — never a silent default.

## Relating New Tables to Legacy Tables

It is fine for a **new** table (one this project owns) to reference a legacy table:

```php
Schema::create('student_notes', function (Blueprint $table) {
    $table->id();
    // FK column lives on the NEW table; the legacy table itself is not touched
    $table->unsignedBigInteger('legacy_student_id');
    $table->text('note');
    $table->timestamps();

    // Only add a real FK constraint if the legacy table's column is confirmed
    // indexed/compatible — otherwise keep it as a plain reference column.
});
```

Only the new table's structure changes. Do not add a matching foreign key column back onto the legacy table.

## Models for Legacy Tables

```php
final class LegacyStudent extends Model
{
    protected $table = 'students'; // legacy table, not owned by this project
    protected $primaryKey = 'student_id';
    public $timestamps = false; // confirm actual columns before assuming

    // Do not add SoftDeletes here unless the legacy table already has deleted_at.
}
```

Prefer a clearly-named model (e.g. prefix or namespace, see project convention) so it's obvious at a glance this model maps to an externally-owned table, not a project-native one.

## Do Not

- Do not write a migration that alters columns/indexes/constraints on a pre-existing table without an explicit, specific request from the user.
- Do not apply project-wide defaults (soft deletes, standard timestamps, activity-log columns) to a legacy table's schema.
- Do not guess a legacy table's columns — inspect the actual schema first.
- Do not silently "fix" or "normalize" a legacy table's structure as part of an unrelated feature.
