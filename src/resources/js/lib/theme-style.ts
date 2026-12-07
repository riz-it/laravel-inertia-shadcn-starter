import type React from 'react';

export type ThemePalette = {
    secondary: string;
    accent: string;
    primaryForeground?: string;
};

type ThemeStyle = React.CSSProperties & {
    '--theme-primary'?: string;
    '--theme-secondary'?: string;
    '--theme-accent'?: string;
    '--background'?: string;
    '--card'?: string;
    '--popover'?: string;
    '--primary'?: string;
    '--primary-foreground'?: string;
    '--secondary'?: string;
    '--secondary-foreground'?: string;
    '--muted'?: string;
    '--muted-foreground'?: string;
    '--accent'?: string;
    '--accent-foreground'?: string;
    '--border'?: string;
    '--input'?: string;
    '--sidebar-primary'?: string;
    '--sidebar-primary-foreground'?: string;
    '--sidebar'?: string;
    '--sidebar-accent'?: string;
    '--sidebar-accent-foreground'?: string;
    '--sidebar-border'?: string;
    '--ring'?: string;
    '--sidebar-ring'?: string;
};

export const themeVariableNames = [
    '--theme-primary',
    '--theme-secondary',
    '--theme-accent',
    '--background',
    '--card',
    '--popover',
    '--primary',
    '--primary-foreground',
    '--secondary',
    '--secondary-foreground',
    '--muted',
    '--muted-foreground',
    '--accent',
    '--accent-foreground',
    '--border',
    '--input',
    '--sidebar-primary',
    '--sidebar-primary-foreground',
    '--sidebar',
    '--sidebar-accent',
    '--sidebar-accent-foreground',
    '--sidebar-border',
    '--ring',
    '--sidebar-ring',
] as const;

export function toThemeCssColor(primaryColor: string): string {
    const normalizedColor = primaryColor.trim();

    return normalizedColor.startsWith('oklch(')
        ? normalizedColor
        : `hsl(${normalizedColor})`;
}

export function createThemeStyle(
    primaryColor?: string | null,
    palette?: ThemePalette | null,
): ThemeStyle {
    if (!primaryColor) {
        return {};
    }

    const primary = toThemeCssColor(primaryColor);
    const secondary = toThemeCssColor(palette?.secondary ?? primaryColor);
    const accent = toThemeCssColor(palette?.accent ?? primaryColor);
    const primaryForeground = toThemeCssColor(
        palette?.primaryForeground ?? 'oklch(0.985 0 0)',
    );

    return {
        '--theme-primary': primary,
        '--theme-secondary': secondary,
        '--theme-accent': accent,
        '--background': `color-mix(in srgb, ${secondary} 3%, var(--theme-background-base))`,
        '--card': `color-mix(in srgb, ${accent} 2%, var(--theme-card-base))`,
        '--popover': `color-mix(in srgb, ${accent} 2%, var(--theme-card-base))`,
        '--primary': primary,
        '--primary-foreground': primaryForeground,
        '--secondary': `color-mix(in srgb, ${secondary} 18%, var(--theme-background-base))`,
        '--secondary-foreground': 'var(--foreground)',
        '--muted': `color-mix(in srgb, ${secondary} 9%, var(--theme-background-base))`,
        '--muted-foreground':
            'color-mix(in srgb, var(--foreground) 62%, var(--theme-background-base))',
        '--accent': `color-mix(in srgb, ${accent} 18%, var(--theme-background-base))`,
        '--accent-foreground': 'var(--foreground)',
        '--border': 'var(--theme-border-base)',
        '--input': 'var(--theme-border-base)',
        '--sidebar-primary': 'var(--sidebar-foreground)',
        '--sidebar-primary-foreground': 'var(--theme-sidebar-base)',
        '--sidebar': 'var(--theme-sidebar-base)',
        '--sidebar-accent':
            'color-mix(in srgb, var(--sidebar-foreground) 8%, var(--theme-sidebar-base))',
        '--sidebar-accent-foreground': 'var(--sidebar-foreground)',
        '--sidebar-border': 'var(--theme-border-base)',
        '--ring': primary,
        '--sidebar-ring':
            'color-mix(in srgb, var(--sidebar-foreground) 45%, var(--theme-sidebar-base))',
    };
}
