import { Head } from '@inertiajs/react';
import { AtSign, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type Props = {
    profile: {
        account: {
            name: string;
            username: string;
            email: string;
            roles: string[];
        };
    };
};

function initials(name: string): string {
    return (
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? '')
            .join('') || 'U'
    );
}

export default function Profile({ profile }: Props) {
    return (
        <>
            <Head title="Profil" />
            <div className="flex flex-col gap-4 p-4">
                <div>
                    <h1 className="font-heading text-xl font-medium">Profil</h1>
                    <p className="text-sm text-muted-foreground">
                        Informasi akun dan role akses Anda.
                    </p>
                </div>
                <Card className="max-w-3xl">
                    <CardHeader>
                        <CardTitle>Informasi akun</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center gap-4">
                            <Avatar size="lg">
                                <AvatarFallback className="bg-primary text-primary-foreground">
                                    {initials(profile.account.name)}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">
                                    {profile.account.name}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Pengguna aplikasi
                                </p>
                            </div>
                        </div>
                        <dl className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-lg border p-4">
                                <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <AtSign className="size-4" />
                                    Username
                                </dt>
                                <dd className="mt-1 font-medium">
                                    {profile.account.username}
                                </dd>
                            </div>
                            <div className="rounded-lg border p-4">
                                <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Mail className="size-4" />
                                    Email
                                </dt>
                                <dd className="mt-1 font-medium">
                                    {profile.account.email}
                                </dd>
                            </div>
                        </dl>
                        <div>
                            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                <ShieldCheck className="size-4" />
                                Role akses
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {profile.account.roles.length > 0 ? (
                                    profile.account.roles.map((role) => (
                                        <Badge key={role} variant="secondary">
                                            {role}
                                        </Badge>
                                    ))
                                ) : (
                                    <span className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <UserRound className="size-4" />
                                        Belum ada role
                                    </span>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
