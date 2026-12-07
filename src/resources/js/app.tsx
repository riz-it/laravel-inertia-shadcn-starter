import { createInertiaApp, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { createThemeStyle, themeVariableNames } from '@/lib/theme-style';
import type { ThemePalette } from '@/lib/theme-style';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

function ThemeRuntime({
    children,
    initialPrimaryColor,
    initialPalette,
}: {
    children: ReactNode;
    initialPrimaryColor?: string | null;
    initialPalette?: ThemePalette | null;
}) {
    const [theme, setTheme] = useState({
        primaryColor: initialPrimaryColor ?? null,
        palette: initialPalette ?? null,
    });
    useEffect(() => {
        const root = document.documentElement;
        const applyTheme = (
            primaryColor?: string | null,
            palette?: ThemePalette | null,
        ) => {
            const style = createThemeStyle(primaryColor, palette);
            themeVariableNames.forEach((property) =>
                style[property]
                    ? root.style.setProperty(property, String(style[property]))
                    : root.style.removeProperty(property),
            );
            setTheme({
                primaryColor: primaryColor ?? null,
                palette: palette ?? null,
            });
        };
        applyTheme(initialPrimaryColor, initialPalette);
        const remove = router.on('navigate', (event) => {
            const theme = (
                event.detail.page.props as {
                    theme?: {
                        primaryColor?: string | null;
                        palette?: ThemePalette | null;
                    };
                }
            ).theme;
            applyTheme(theme?.primaryColor, theme?.palette);
        });

        return () => {
            remove();
            themeVariableNames.forEach((property) =>
                root.style.removeProperty(property),
            );
        };
    }, [initialPalette, initialPrimaryColor]);

    return (
        <div style={createThemeStyle(theme.primaryColor, theme.palette)}>
            {children}
        </div>
    );
}

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) =>
        name === 'site/home'
            ? null
            : name.startsWith('auth/')
              ? AuthLayout
              : name.startsWith('office/settings/')
                ? [AppLayout, SettingsLayout]
                : AppLayout,
    strictMode: true,
    withApp(app, { page }) {
        return (
            <TooltipProvider delayDuration={0}>
                <ThemeRuntime
                    initialPrimaryColor={page.props.theme.primaryColor}
                    initialPalette={page.props.theme.palette}
                >
                    {app}
                    <Toaster />
                </ThemeRuntime>
            </TooltipProvider>
        );
    },
    progress: { color: 'hsl(var(--primary))' },
});

initializeTheme();
