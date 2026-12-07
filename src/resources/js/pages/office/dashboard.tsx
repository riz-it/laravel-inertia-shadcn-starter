import { Head, Link } from '@inertiajs/react';
import { Activity, Palette, ShieldCheck, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { dashboard } from '@/routes/office';
import { index as activityLogsIndex } from '@/routes/office/activity-logs';
import { index as rolesIndex } from '@/routes/office/roles';
import { edit as appearanceEdit } from '@/routes/office/settings/appearance';
import { index as usersIndex } from '@/routes/office/users';

const starterFeatures = [
    {
        title: 'User & RBAC',
        description:
            'Kelola user, role, dan permission sebagai fondasi akses aplikasi.',
        href: usersIndex.url(),
        icon: Users,
    },
    {
        title: 'Role & Permission',
        description:
            'Susun hak akses sesuai kebutuhan fitur yang akan dikembangkan.',
        href: rolesIndex.url(),
        icon: ShieldCheck,
    },
    {
        title: 'Activity Log',
        description:
            'Tinjau jejak aktivitas penting yang terjadi di dalam aplikasi.',
        href: activityLogsIndex.url(),
        icon: Activity,
    },
    {
        title: 'Appearance',
        description: 'Atur mode tampilan dan warna utama aplikasi.',
        href: appearanceEdit.url(),
        icon: Palette,
    },
];

export default function Dashboard() {
    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-6 p-4">
                <div>
                    <p className="text-sm font-medium text-primary">Starter</p>
                    <h1 className="font-heading text-2xl font-semibold tracking-tight">
                        Dashboard
                    </h1>
                    <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                        Fondasi aplikasi sudah siap. Mulai pengembangan fitur
                        bisnis dari struktur Office dan Site yang tersedia.
                    </p>
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {starterFeatures.map(
                        ({ title, description, href, icon: Icon }) => (
                            <Card key={title}>
                                <CardHeader>
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                        <Icon className="size-5" />
                                    </span>
                                    <CardTitle>{title}</CardTitle>
                                    <CardDescription>
                                        {description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Button variant="outline" asChild>
                                        <Link href={href}>Buka</Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        ),
                    )}
                </div>
            </div>
        </>
    );
}

Dashboard.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }] };
