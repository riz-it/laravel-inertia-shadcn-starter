import { Head, Link, usePage } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    Palette,
    ShieldCheck,
    Users,
} from 'lucide-react';
import SiteFooter from '@/components/site/site-footer';
import SiteHeader from '@/components/site/site-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { createThemeStyle } from '@/lib/theme-style';
import { login } from '@/routes';

const features = [
    {
        title: 'Authentication',
        description:
            'Login-only authentication yang siap dihubungkan ke mekanisme autentikasi proyek Anda.',
        icon: ShieldCheck,
    },
    {
        title: 'User & RBAC',
        description:
            'Manajemen user, role, dan permission berbasis Spatie Laravel Permission.',
        icon: Users,
    },
    {
        title: 'Activity Log',
        description:
            'Audit trail untuk tindakan penting pengguna dan perubahan resource.',
        icon: Activity,
    },
    {
        title: 'Appearance',
        description:
            'Mode terang, gelap, sistem, serta warna utama yang fleksibel.',
        icon: Palette,
    },
];

export default function HomePage() {
    const { theme } = usePage().props;

    return (
        <div
            style={createThemeStyle(theme.primaryColor, theme.palette)}
            className="min-h-screen bg-background font-sans text-foreground antialiased"
        >
            <Head title="Starter" />
            <SiteHeader />
            <main>
                <section className="border-b bg-muted/30">
                    <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:py-32">
                        <p className="text-sm font-medium text-primary">
                            Laravel + Inertia + React
                        </p>
                        <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-6xl">
                            Starter yang bersih untuk aplikasi berikutnya.
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
                            Fondasi autentikasi, RBAC, activity log, DataTable,
                            dan appearance sudah tersedia agar Anda dapat fokus
                            membangun fitur bisnis.
                        </p>
                        <Button asChild size="lg" className="mt-8">
                            <Link href={login()}>
                                Masuk ke Office
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    </div>
                </section>
                <section className="py-20">
                    <div className="mx-auto max-w-7xl px-4">
                        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                            {features.map(
                                ({ title, description, icon: Icon }) => (
                                    <Card key={title}>
                                        <CardContent className="p-6">
                                            <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                <Icon className="size-5" />
                                            </span>
                                            <h2 className="mt-5 font-semibold">
                                                {title}
                                            </h2>
                                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                                {description}
                                            </p>
                                        </CardContent>
                                    </Card>
                                ),
                            )}
                        </div>
                    </div>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}
