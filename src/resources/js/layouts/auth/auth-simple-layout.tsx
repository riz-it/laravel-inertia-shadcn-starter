import { Link } from '@inertiajs/react';
import { Blocks } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh items-center bg-muted/30 p-4 sm:p-6">
            <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card shadow-lg lg:min-h-[34rem] lg:grid-cols-[1fr_1fr]">
                <section className="relative hidden overflow-hidden bg-primary p-6 text-primary-foreground lg:flex lg:flex-col lg:p-8">
                    <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full border-[16px] border-primary-foreground/10" />
                    <div className="pointer-events-none absolute -bottom-20 -left-14 size-48 rounded-full bg-primary-foreground/10" />

                    <div className="relative flex flex-1 items-center">
                        <div className="max-w-xs space-y-5">
                            <div className="space-y-3">
                                <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-primary-foreground/70 uppercase">
                                    <Blocks className="size-3.5" />
                                    <span>Application Starter</span>
                                </div>

                                <h1 className="text-3xl leading-tight font-semibold tracking-tight">
                                    Starter
                                </h1>
                                <p className="text-sm leading-6 text-primary-foreground/75">
                                    Fondasi Laravel dan React untuk membangun
                                    aplikasi dengan cepat dan konsisten.
                                </p>
                            </div>

                            <p className="max-w-[17rem] text-xs leading-5 text-primary-foreground/65">
                                Authentication, RBAC, activity log, dan tema
                                dinamis sudah siap digunakan.
                            </p>
                        </div>
                    </div>

                    <p className="relative text-[11px] text-primary-foreground/55">
                        Build your next application from a clean foundation.
                    </p>
                </section>

                <main className="flex items-center justify-center p-6 sm:p-8">
                    <div className="w-full max-w-xs">
                        <Link
                            href={home()}
                            aria-label="Beranda"
                            className="mb-8 flex w-fit items-center justify-center lg:hidden"
                        >
                            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <AppLogoIcon className="size-5 fill-current" />
                            </span>
                        </Link>

                        <div className="mb-6 space-y-2">
                            <h2 className="text-2xl font-semibold tracking-tight">
                                {title}
                            </h2>
                            <p className="text-xs leading-5 text-muted-foreground">
                                {description}
                            </p>
                        </div>

                        {children}

                        <p className="mt-6 text-center text-[11px] leading-4 text-muted-foreground">
                            Starter.
                        </p>
                    </div>
                </main>
            </div>
        </div>
    );
}
