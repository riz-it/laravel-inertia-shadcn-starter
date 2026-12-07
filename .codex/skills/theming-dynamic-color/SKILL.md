---
name: theming-dynamic-color
description: Apply the project's dynamic/flexible primary color theming convention built on shadcn/ui + Tailwind CSS variables. Use when implementing a theme/branding settings feature, or any time UI colors are hardcoded and should instead respect the configurable primary color.
---

# Flexible Primary Color Theming

The project's primary brand color must be **changeable at runtime** (e.g. via a Settings/Tema page), not hardcoded in Tailwind classes or component code.

## Core Principle

shadcn/ui already themes through CSS variables (`--primary`, `--primary-foreground`, etc.) defined in `resources/css/app.css`. Never hardcode a color like `bg-blue-600` for primary actions — always use the semantic Tailwind classes that map to those variables (`bg-primary`, `text-primary-foreground`, `border-primary`, `ring-primary`).
Changing the app appearance should normally mean changing theme tokens, not redesigning shadcn components or replacing the default starter-kit layout/sidebar.

## CSS Variable Setup

`resources/css/app.css` already defines something like:

```css
:root {
  --primary: 222.2 47.4% 11.2%;
  --primary-foreground: 210 40% 98%;
  /* ...other shadcn variables */
}
```

To make the primary color dynamic, these values must be overridable at runtime via inline `style` on `<html>`/`<body>`, not only compiled at build time.

## Storing the Color

Persist the chosen color server-side (single row settings table or a `settings` key/value table), not only in `localStorage` — it should apply consistently for every user/session and survive across devices, unless the project explicitly wants a per-user preference (in which case store it on the `User` record instead).

```php
Schema::create('app_settings', function (Blueprint $table) {
    $table->id();
    $table->string('key')->unique();
    $table->string('value');
    $table->timestamps();
});
```

Example key: `primary_color` storing an HSL triplet string, e.g. `"221.2 83.2% 53.3%"`, matching the format shadcn CSS variables expect (`H S% L%`, no `hsl()` wrapper, no commas).

## Applying the Color at Runtime

Share the setting to every Inertia page via `HandleInertiaRequests` middleware:

```php
public function share(Request $request): array
{
    return array_merge(parent::share($request), [
        'theme' => [
            'primaryColor' => AppSetting::get('primary_color', '221.2 83.2% 53.3%'),
        ],
    ]);
}
```

Apply it once at the root layout so every shadcn component picks it up automatically:

```tsx
// resources/js/Layouts/AppLayout.tsx
import { usePage } from '@inertiajs/react';

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const { theme } = usePage().props as { theme: { primaryColor: string } };

    return (
        <div style={{ '--primary': theme.primaryColor } as React.CSSProperties}>
            {children}
        </div>
    );
}
```

Because every shadcn component uses `bg-primary`/`text-primary` (which resolve to `hsl(var(--primary))`), overriding the CSS variable at the layout root re-themes the entire app without touching individual components.

## Settings Feature (UI)

```
app/Http/Controllers/AppSettingController.php
app/Http/Requests/UpdateThemeRequest.php
app/Services/AppSettingService.php
resources/js/Pages/Settings/Theme.tsx
```

- Use a shadcn color picker or a curated palette of preset swatches (safer for consistent contrast) plus an optional custom HSL/hex input.
- Validate the submitted color format server-side (`UpdateThemeRequest`) before persisting.
- Required permission: `settings.update-theme`. Register it in `PermissionSeeder` like any other resource (see `laravel-rbac-feature`).
- Log the change via `laravel-activity-log` (`activity('settings')->log('Primary color updated')`).

## Rules for All Other Feature Work

- Never write raw color hex/HSL values directly in a component (`style={{ color: '#2563eb' }}`) for anything meant to reflect the brand/primary color — use `bg-primary`, `text-primary`, `border-primary`, `ring-primary`, or `var(--primary)` if raw CSS is unavoidable.
- Non-primary semantic colors (destructive, success, warning, muted) stay as shadcn's existing separate variables — do not conflate them with the dynamic primary color.
- When adding a new shadcn component/variant, confirm it inherits from the theme variables rather than being given a fixed color.
- Do not change layout, sidebar structure, cards, spacing, typography scale, or page composition when the request is only to adjust branding/color.

## Do Not

- Do not hardcode primary-color Tailwind classes like `bg-blue-600` for buttons/links/badges that represent the brand color.
- Do not store the theme color only in `localStorage`/client state as the source of truth — persist it server-side.
- Do not let every component fetch and apply the color independently — apply once at the root layout.
- Do not use theming work as a reason to rebuild existing shadcn/starter-kit screens.
