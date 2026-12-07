import { Head, useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { toThemeCssColor } from '@/lib/theme-style';
import type { ThemePalette } from '@/lib/theme-style';
import { cn } from '@/lib/utils';
import { update } from '@/routes/office/settings/theme';

type ThemePreset = {
    name: string;
    primary: string;
    palette: ThemePalette;
};

type ThemeFormData = {
    primary_color: string;
    theme_palette: ThemePalette | null;
};

const PRESETS: ThemePreset[] = [
    {
        name: 'Biru',
        primary: '221.2 83.2% 53.3%',
        palette: {
            secondary: 'oklch(82% .12 220)',
            accent: 'oklch(70% .16 250)',
        },
    },
    {
        name: 'Ungu',
        primary: '262.1 83.3% 57.8%',
        palette: {
            secondary: 'oklch(84% .1 285)',
            accent: 'oklch(70% .14 320)',
        },
    },
    {
        name: 'Hijau',
        primary: '142.1 76.2% 36.3%',
        palette: {
            secondary: 'oklch(84% .12 120)',
            accent: 'oklch(68% .14 160)',
        },
    },
    {
        name: 'Merah',
        primary: '0 72.2% 50.6%',
        palette: {
            secondary: 'oklch(86% .1 35)',
            accent: 'oklch(70% .15 15)',
        },
    },
    {
        name: 'Oranye',
        primary: '24.6 95% 53.1%',
        palette: {
            secondary: 'oklch(86% .11 75)',
            accent: 'oklch(70% .16 35)',
        },
    },
    {
        name: 'Toska',
        primary: '173.4 80.4% 40%',
        palette: {
            secondary: 'oklch(84% .11 190)',
            accent: 'oklch(68% .14 165)',
        },
    },
    {
        name: 'Violet',
        primary: '280 65% 60%',
        palette: {
            secondary: 'oklch(84% .1 300)',
            accent: 'oklch(70% .15 265)',
        },
    },
    {
        name: 'Pink',
        primary: '340 75% 55%',
        palette: {
            secondary: 'oklch(86% .11 350)',
            accent: 'oklch(72% .14 325)',
        },
    },
    {
        name: 'Hitam',
        primary: '0 0% 0%',
        palette: {
            secondary: 'oklch(35% .03 260)',
            accent: 'oklch(55% .06 260)',
        },
    },
    {
        name: 'Kuning Akademik',
        primary: 'oklch(68% .184 86.047)',
        palette: {
            secondary: 'oklch(78% .11 105)',
            accent: 'oklch(32% .04 70)',
            primaryForeground: 'oklch(0.985 0 0)',
        },
    },
];

export default function Theme({
    primaryColor,
    themePalette,
}: {
    primaryColor: string | null;
    themePalette: ThemePalette | null;
}) {
    const { data, setData, patch, processing, errors } = useForm<ThemeFormData>(
        {
            primary_color: primaryColor ?? '',
            theme_palette: themePalette,
        },
    );

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(update.url(), { preserveScroll: true });
    };

    return (
        <>
            <Head title="Theme settings" />

            <div className="space-y-6">
                <div>
                    <h2 className="font-heading text-xl font-medium">
                        Primary color
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Choose a color palette used across the app. Each preset
                        combines primary, secondary, and accent colors.
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <div className="grid gap-2">
                        <Label>Presets</Label>
                        <div className="flex flex-wrap gap-3">
                            {PRESETS.map((preset) => (
                                <button
                                    key={preset.primary}
                                    type="button"
                                    onClick={() => {
                                        setData(
                                            'primary_color',
                                            preset.primary,
                                        );
                                        setData(
                                            'theme_palette',
                                            preset.palette,
                                        );
                                    }}
                                    aria-label={`Set ${preset.name} theme`}
                                    className={cn(
                                        'h-9 w-9 rounded-full ring-2 ring-offset-2 ring-offset-background transition',
                                        data.primary_color === preset.primary
                                            ? 'ring-ring'
                                            : 'ring-transparent hover:ring-muted-foreground/40',
                                    )}
                                    style={{
                                        background: `linear-gradient(135deg, ${toThemeCssColor(preset.primary)} 0%, ${toThemeCssColor(preset.palette.secondary)} 55%, ${toThemeCssColor(preset.palette.accent)} 100%)`,
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="primary_color">
                            Custom HSL / OKLCH
                        </Label>
                        <div className="flex items-center gap-3">
                            <div
                                className="h-9 w-9 shrink-0 rounded-full ring-1 ring-foreground/10"
                                style={{
                                    backgroundColor: data.primary_color
                                        ? toThemeCssColor(data.primary_color)
                                        : 'var(--primary)',
                                }}
                            />
                            <Input
                                id="primary_color"
                                value={data.primary_color}
                                onChange={(e) => {
                                    setData('primary_color', e.target.value);
                                    setData('theme_palette', null);
                                }}
                                placeholder="221.2 83.2% 53.3%"
                                className="max-w-xs"
                            />
                        </div>
                        <InputError message={errors.primary_color} />
                    </div>

                    <Button type="submit" disabled={processing}>
                        {processing && <Spinner />}
                        Save theme
                    </Button>
                </form>
            </div>
        </>
    );
}
