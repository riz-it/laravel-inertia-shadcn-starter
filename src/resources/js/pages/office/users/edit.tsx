import { Head } from '@inertiajs/react';
import { UserForm } from '@/components/users/user-form';
import type { RoleOption } from '@/components/users/user-form';
import { update } from '@/routes/office/users';

type ManagedUser = {
    id: number;
    name: string;
    username: string;
    email: string;
    is_active: boolean;
    roles: RoleOption[];
};

export default function Edit({
    managedUser,
    roles,
}: {
    managedUser: ManagedUser;
    roles: RoleOption[];
}) {
    return (
        <>
            <Head title={`Edit ${managedUser.name}`} />
            <div className="flex flex-col gap-4 p-4">
                <div>
                    <h2 className="font-heading text-xl font-medium">
                        Edit user
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Perbarui profil, password, status, dan role pengguna.
                    </p>
                </div>
                <UserForm
                    roles={roles}
                    initial={{
                        name: managedUser.name,
                        username: managedUser.username,
                        email: managedUser.email,
                        isActive: managedUser.is_active,
                        roleIds: managedUser.roles.map((role) => role.id),
                    }}
                    action={update.url(managedUser)}
                    method="put"
                    submitLabel="Perbarui user"
                />
            </div>
        </>
    );
}
