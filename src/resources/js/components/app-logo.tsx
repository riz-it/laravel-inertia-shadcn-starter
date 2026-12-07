import { usePage } from '@inertiajs/react';

import AppLogoIcon from '@/components/app-logo-icon';

type Props = {
    label?: string;
    subtitle?: string;
    logoSrc?: string;
};

export default function AppLogo({ label, subtitle, logoSrc }: Props) {
    const { name } = usePage().props;
    const brandName = label ?? name;

    return (
        <>
            {logoSrc ? (
                <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md">
                    <img
                        src={logoSrc}
                        alt={brandName}
                        className="size-full object-contain"
                    />
                </div>
            ) : (
                <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                    <AppLogoIcon className="size-5 fill-current text-sidebar-primary-foreground" />
                </div>
            )}
            <div className="ml-1 grid min-w-0 flex-1 text-left text-sm">
                <span className="truncate leading-tight font-semibold">
                    {brandName}
                </span>
                {subtitle ? (
                    <span className="truncate text-xs leading-tight text-muted-foreground">
                        {subtitle}
                    </span>
                ) : null}
            </div>
        </>
    );
}
